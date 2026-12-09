/* =========================================================
   CHECK-UP DAS SALAS + DENÚNCIAS
   - Check-up de INÍCIO: 5 minutos antes da reserva começar.
   - Check-up de FIM: 5 minutos antes da reserva terminar.
   - A tela só fecha quando a pessoa responde tudo.
   - Qualquer pessoa pode denunciar um problema (no check-up e no
     histórico). Os administradores recebem no sino do topo.
   Precisa ser carregado DEPOIS do script.js.
========================================================= */

const CHECKUP_ANTES = 5 * 60 * 1000;               // abre 5 min antes
const CHECKUP_VALIDADE = 24 * 60 * 60 * 1000;      // check-up de fim vale por 24h após o término
const CHECKUP_CHECAGEM = 15 * 1000;                // confere a cada 15 segundos
const DENUNCIAS_CHECAGEM = 30 * 1000;              // admin: confere denúncias a cada 30 segundos

const NOMES_RECURSOS_CHECKUP = {
    projetor: "Projetor",
    quadro: "Quadro branco",
    som: "Caixa de som",
    acessivel: "Recursos de acessibilidade"
};

let checkupsFeitos = {};
let checkupEmAndamento = false;


/* =========================================================
   CHECK-UP: o que já foi feito (neste navegador + banco)
========================================================= */

function chaveCheckups() {

    const user = getCurrentUser();

    return "conecta_checkups_" + (user && user.email ? user.email.toLowerCase() : "sem-usuario");

}


function lerCheckupsLocais() {

    try {
        const saved = JSON.parse(localStorage.getItem(chaveCheckups()));
        if (saved && typeof saved === "object") return saved;
    } catch (error) {
        // dados corrompidos: começa do zero
    }

    return {};

}


function salvarCheckupsLocais() {

    try {
        localStorage.setItem(chaveCheckups(), JSON.stringify(checkupsFeitos));
    } catch (error) {
        // sem espaço ou bloqueado: o banco ainda guarda
    }

}


function chaveDoCheckup(item, tipo) {

    return `${item.id}:${tipo}`;

}


// Marca como feito o que o banco já tem (vale para outro navegador/computador)
async function carregarCheckupsDoBanco() {

    try {

        const user = await garantirSessao();

        const { data, error } = await db
            .from("checkups")
            .select("reservation_id, kind")
            .eq("user_email", (user.email || "").toLowerCase());

        if (error) throw error;

        data.forEach(linha => {
            const chave = `${linha.reservation_id}:${linha.kind}`;
            if (!checkupsFeitos[chave]) checkupsFeitos[chave] = { enviado: true };
        });

        salvarCheckupsLocais();

    } catch (error) {
        console.warn("Check-ups: não consegui consultar o banco.", error);
    }

}


// Envia ao banco os check-ups que ainda não foram enviados
async function enviarCheckupsPendentes() {

    const chaves = Object.keys(checkupsFeitos)
        .filter(chave => checkupsFeitos[chave].row && !checkupsFeitos[chave].enviado);

    if (!chaves.length) return;

    for (const chave of chaves) {

        try {

            const { error } = await db.from("checkups").insert(checkupsFeitos[chave].row);

            // 23505 = já existia (tudo certo)
            if (error && error.code !== "23505") throw error;

            checkupsFeitos[chave].enviado = true;

        } catch (error) {
            console.warn("Check-ups: não consegui enviar ao banco.", error);
            break;
        }

    }

    salvarCheckupsLocais();

}


/* =========================================================
   CHECK-UP: quais estão pendentes
========================================================= */

function inicioDaReservaCheckup(item) {
    return new Date(`${item.date}T${item.startTime}:00`);
}

function fimDaReservaCheckup(item) {
    return new Date(`${item.date}T${item.endTime}:00`);
}


function checkupsPendentes() {

    const agora = Date.now();
    const lista = [];

    reservations.forEach(item => {

        if (!isMine(item)) return;

        const inicio = inicioDaReservaCheckup(item).getTime();
        const fim = fimDaReservaCheckup(item).getTime();

        if (Number.isNaN(inicio) || Number.isNaN(fim)) return;

        // Início: de 5 min antes até a reserva começar (depois disso, pula)
        if (
            agora >= inicio - CHECKUP_ANTES &&
            agora < inicio &&
            !checkupsFeitos[chaveDoCheckup(item, "inicio")]
        ) {
            lista.push({ item, tipo: "inicio", quando: inicio });
        }

        // Fim: de 5 min antes do término até 24h depois (se não respondeu)
        if (
            agora >= fim - CHECKUP_ANTES &&
            agora <= fim + CHECKUP_VALIDADE &&
            !checkupsFeitos[chaveDoCheckup(item, "fim")]
        ) {
            lista.push({ item, tipo: "fim", quando: fim });
        }

    });

    lista.sort((a, b) => a.quando - b.quando);

    return lista;

}


function conferirCheckups() {

    if (checkupEmAndamento) return;

    if (!getCurrentUser()) return;

    const pendentes = checkupsPendentes();

    if (!pendentes.length) return;

    mostrarCheckup(pendentes[0], pendentes.length);

}


/* =========================================================
   CHECK-UP: a tela
========================================================= */

function nomeDoRecurso(id) {

    const padrao = typeof RESOURCES !== "undefined"
        ? RESOURCES.find(recurso => recurso.id === id)
        : null;

    return NOMES_RECURSOS_CHECKUP[id] || (padrao ? padrao.label : id);

}


function perguntaSimNao(nome, titulo, textoSim, textoNao) {

    return `
        <div class="checkup-field">
            <p class="checkup-question">${escapeHTML(titulo)}</p>
            <div class="checkup-choices">
                <label class="checkup-choice ok">
                    <input type="radio" name="${nome}" value="sim">
                    <span>${textoSim}</span>
                </label>
                <label class="checkup-choice problem">
                    <input type="radio" name="${nome}" value="nao">
                    <span>${textoNao}</span>
                </label>
            </div>
        </div>
    `;

}


// opções: { teste: true } mostra a tela sem salvar nada (para ensaiar)
function mostrarCheckup(pendente, total = 1, opcoes = {}) {

    checkupEmAndamento = true;

    const { item, tipo } = pendente;

    const sala = rooms.find(room => room.id === item.room);
    const nomeSala = sala ? sala.name : item.roomName;
    const recursos = sala ? (sala.resources || []) : [];

    const temComputadores = recursos.includes("computadores");
    const outros = recursos.filter(id => id !== "computadores");
    const semNada = !temComputadores && !outros.length;

    const ehInicio = tipo === "inicio";


    const overlay = document.createElement("div");
    overlay.className = "checkup-overlay checkup-bloqueante";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    overlay.innerHTML = `
        <form class="checkup-card" novalidate>

            <span class="checkup-badge ${ehInicio ? "inicio" : "fim"}">
                ${ehInicio ? "Check-up de início" : "Check-up de fim"}
                ${total > 1 ? ` · ${total} pendentes` : ""}
            </span>

            <h2>${escapeHTML(nomeSala)}</h2>

            <p class="checkup-sub">
                Reserva de ${formatDate(item.date)}, ${formatRange(item)}.
                ${ehInicio
                    ? "Confira a sala antes de começar."
                    : "Confira a sala antes de sair."}
                Esta tela só fecha depois que você responder tudo.
            </p>

            ${temComputadores ? `
                <div class="checkup-field">
                    <p class="checkup-question">Quantos computadores estão funcionando?</p>
                    <div class="checkup-choices">
                        <label class="checkup-choice ok">
                            <input type="radio" name="pcs" value="todos">
                            <span>Todos os computadores</span>
                        </label>
                        <label class="checkup-choice number">
                            <input type="radio" name="pcs" value="qtd">
                            <span>Só alguns:</span>
                            <input
                                type="text"
                                inputmode="numeric"
                                autocomplete="off"
                                maxlength="3"
                                id="checkupQtd"
                                class="checkup-number"
                                placeholder="0"
                                aria-label="Quantidade de computadores funcionando"
                            >
                        </label>
                    </div>
                </div>
            ` : ""}

            ${outros.map(id => perguntaSimNao(
                "rec-" + id,
                `${nomeDoRecurso(id)}: está utilizável?`,
                "Funcionando",
                "Com problema"
            )).join("")}

            ${semNada ? perguntaSimNao(
                "sala-ok",
                "A sala está em condições de uso?",
                "Sim, tudo certo",
                "Não, há problema"
            ) : ""}

            <div class="checkup-field">
                <label class="checkup-question" for="checkupObs">
                    Observações <small>(opcional)</small>
                </label>
                <textarea
                    id="checkupObs"
                    rows="2"
                    maxlength="400"
                    placeholder="Ex.: computador 3 não liga, cadeira quebrada..."
                ></textarea>
            </div>

            <div class="checkup-actions">

                <button type="button" class="secondary-button checkup-report">
                    ⚑ Denunciar um problema
                </button>

                <button type="submit" class="primary-button checkup-send" disabled>
                    Concluir check-up
                </button>

            </div>

            <p class="checkup-hint" id="checkupHint">
                Responda todas as perguntas para concluir.
            </p>

        </form>
    `;

    document.body.appendChild(overlay);
    document.body.classList.add("checkup-aberto");


    const form = overlay.querySelector("form");
    const botaoEnviar = overlay.querySelector(".checkup-send");
    const campoQtd = overlay.querySelector("#checkupQtd");


    function escolhido(nome) {
        const marcado = form.querySelector(`input[name="${nome}"]:checked`);
        return marcado ? marcado.value : null;
    }

    function tudoRespondido() {

        if (temComputadores) {

            const pcs = escolhido("pcs");

            if (!pcs) return false;

            if (pcs === "qtd" && !/^\d+$/.test(campoQtd.value.trim())) return false;

        }

        if (outros.some(id => !escolhido("rec-" + id))) return false;

        if (semNada && !escolhido("sala-ok")) return false;

        return true;

    }

    function validar() {

        const pronto = tudoRespondido();

        botaoEnviar.disabled = !pronto;

        overlay.querySelector("#checkupHint").hidden = pronto;

    }


    // Só aceita números na caixinha de computadores
    if (campoQtd) {

        campoQtd.addEventListener("input", () => {
            campoQtd.value = campoQtd.value.replace(/\D/g, "").slice(0, 3);
            validar();
        });

        // Clicar ou digitar na caixinha escolhe "só alguns"
        campoQtd.addEventListener("focus", () => {
            form.querySelector('input[name="pcs"][value="qtd"]').checked = true;
            validar();
        });

        form.querySelector('input[name="pcs"][value="todos"]')
            .addEventListener("change", () => {
                campoQtd.value = "";
            });

    }

    form.addEventListener("change", validar);


    // Denunciar sem fechar o check-up
    overlay.querySelector(".checkup-report").addEventListener("click", () => {

        abrirDenuncia({
            contexto: "checkup",
            salaId: item.room,
            salaNome: nomeSala,
            reservaId: item.id,
            resumo: `${ehInicio ? "Check-up de início" : "Check-up de fim"} · ${formatDate(item.date)}, ${formatRange(item)}`
        });

    });


    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (!tudoRespondido()) return;

        // Ensaio: fecha sem salvar
        if (opcoes.teste) {
            fecharCheckup(overlay);
            showToast("Ensaio do check-up concluído (nada foi salvo).");
            return;
        }

        botaoEnviar.disabled = true;

        const computadores = !temComputadores
            ? null
            : escolhido("pcs") === "todos"
                ? "todos"
                : String(Number(campoQtd.value.trim()));

        const resultado = {};

        outros.forEach(id => {
            resultado[id] = escolhido("rec-" + id) === "sim";
        });

        if (semNada) resultado.sala = escolhido("sala-ok") === "sim";

        const observacoes = overlay.querySelector("#checkupObs").value.trim();

        const user = await garantirSessao().catch(() => null);

        const email = (user ? user.email : getCurrentUser().email).toLowerCase();

        const registro = {
            reservation_id: item.id,
            kind: tipo,
            user_email: email,
            user_name: (getCurrentUser() || {}).nome || null,
            room_id: item.room,
            room_name: nomeSala,
            computers: computadores,
            resources: resultado,
            notes: observacoes || null
        };

        checkupsFeitos[chaveDoCheckup(item, tipo)] = {
            at: new Date().toISOString(),
            enviado: false,
            row: registro
        };

        salvarCheckupsLocais();


        // Se algo está com problema, avisa os administradores sozinho
        const comProblema = Object.keys(resultado).filter(id => resultado[id] === false);

        if (comProblema.length) {

            const lista = comProblema
                .map(id => id === "sala" ? "A sala não está em condições de uso" : nomeDoRecurso(id))
                .join(", ");

            enviarDenuncia({
                contexto: "checkup",
                salaId: item.room,
                salaNome: nomeSala,
                reservaId: item.id,
                resumo: `${ehInicio ? "Check-up de início" : "Check-up de fim"} · ${formatDate(item.date)}, ${formatRange(item)}`,
                mensagem: `Marcado como com problema no check-up: ${lista}.` +
                    (observacoes ? ` Observação: ${observacoes}` : "")
            }).catch(error => console.warn("Denúncia automática não enviada.", error));

        }


        fecharCheckup(overlay);

        showToast("Check-up concluído. Obrigado!");

        enviarCheckupsPendentes();

        // Se tiver outro pendente, já mostra
        setTimeout(conferirCheckups, 400);

    });


    validar();

    const primeiro = form.querySelector("input");
    if (primeiro) primeiro.focus();

}


function fecharCheckup(overlay) {

    overlay.remove();

    checkupEmAndamento = false;

    if (!document.querySelector(".checkup-overlay")) {
        document.body.classList.remove("checkup-aberto");
    }

}


/* =========================================================
   DENÚNCIAS: enviar
========================================================= */

function mensagemErroDenuncia(error) {

    const texto = (error && error.message) || String(error);

    if (/does not exist|schema cache|relation/i.test(texto)) {
        return "A tabela de denúncias ainda não existe no banco. Rode o arquivo atualizacao-banco.sql no Supabase.";
    }

    if (/row-level security/i.test(texto)) {
        return "o banco recusou o envio (permissão). Saia e entre de novo.";
    }

    return texto;

}


async function enviarDenuncia({ contexto, salaId, salaNome, reservaId, resumo, mensagem }) {

    const user = await garantirSessao();

    const nome = (user.user_metadata && user.user_metadata.nome) ||
        (getCurrentUser() || {}).nome ||
        (user.email || "").split("@")[0];

    const { error } = await db.from("reports").insert({
        reporter_email: (user.email || "").toLowerCase(),
        reporter_name: nome,
        context: contexto,
        room_id: salaId || null,
        room_name: salaNome || null,
        reservation_id: reservaId || null,
        summary: resumo || null,
        message: mensagem
    });

    if (error) throw error;

}


/* =========================================================
   DENÚNCIAS: caixa "qual o problema?"
========================================================= */

function abrirDenuncia(dados) {

    // Só uma caixa de denúncia por vez
    if (document.querySelector(".denuncia-overlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "checkup-overlay denuncia-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    overlay.innerHTML = `
        <form class="checkup-card denuncia-card" novalidate>

            <span class="checkup-badge denuncia">Denúncia</span>

            <h2>Qual é o problema?</h2>

            <p class="checkup-sub">
                Os administradores vão receber e resolver o mais rápido possível.
            </p>

            ${dados.resumo ? `
                <div class="denuncia-sobre">
                    <strong>${dados.salaNome ? escapeHTML(dados.salaNome) : "Sobre"}</strong>
                    <span>${escapeHTML(dados.resumo)}</span>
                </div>
            ` : ""}

            <div class="checkup-field">
                <label class="checkup-question" for="denunciaTexto">
                    Descreva o que aconteceu
                </label>
                <textarea
                    id="denunciaTexto"
                    rows="4"
                    maxlength="600"
                    placeholder="Ex.: o projetor não liga, o computador 5 está quebrado, a sala estava bagunçada..."
                ></textarea>
            </div>

            <div class="checkup-actions">

                <button type="button" class="secondary-button denuncia-cancelar">
                    Cancelar
                </button>

                <button type="submit" class="primary-button denuncia-enviar" disabled>
                    Enviar denúncia
                </button>

            </div>

        </form>
    `;

    document.body.appendChild(overlay);
    document.body.classList.add("checkup-aberto");

    const form = overlay.querySelector("form");
    const texto = overlay.querySelector("#denunciaTexto");
    const botao = overlay.querySelector(".denuncia-enviar");

    function fechar() {
        overlay.remove();
        if (!document.querySelector(".checkup-overlay")) {
            document.body.classList.remove("checkup-aberto");
        }
    }

    overlay.fecharDenuncia = fechar;

    texto.addEventListener("input", () => {
        botao.disabled = texto.value.trim().length < 5;
    });

    overlay.querySelector(".denuncia-cancelar").addEventListener("click", fechar);

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const mensagem = texto.value.trim();

        if (mensagem.length < 5) return;

        botao.disabled = true;
        botao.textContent = "Enviando...";

        try {

            await enviarDenuncia({ ...dados, mensagem });

            fechar();

            showToast("Denúncia enviada. Os administradores foram avisados.");

        } catch (error) {

            console.error("Erro ao enviar denúncia:", error);

            botao.disabled = false;
            botao.textContent = "Enviar denúncia";

            showToast("Não foi possível enviar: " + mensagemErroDenuncia(error), "error");

        }

    });

    texto.focus();

}


// Botão "Denunciar" do histórico geral
document.addEventListener("click", event => {

    const botao = event.target.closest("[data-report-history]");

    if (!botao) return;

    const entrada = historyList.find(item => String(item.id) === botao.dataset.reportHistory);

    if (!entrada) return;

    const r = entrada.reservation;

    const verbos = {
        criada: "reservou",
        editada: "editou a reserva da",
        cancelada: "cancelou a reserva da"
    };

    abrirDenuncia({
        contexto: "historico",
        salaId: r.room,
        salaNome: r.roomName,
        reservaId: r.id || null,
        resumo: `${entrada.byName} ${verbos[entrada.type] || "mexeu na reserva da"} ${r.roomName} · ${formatDate(r.date)}, ${formatRange(r)}`
    });

});


// ESC: fecha só a caixa de denúncia; o check-up nunca fecha sozinho
document.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    const denuncia = document.querySelector(".denuncia-overlay");

    if (denuncia && denuncia.fecharDenuncia) {
        denuncia.fecharDenuncia();
        event.stopImmediatePropagation();
        return;
    }

    if (document.querySelector(".checkup-bloqueante")) {
        event.preventDefault();
        event.stopImmediatePropagation();
    }

}, true);


/* =========================================================
   DENÚNCIAS: sino e painel dos administradores
========================================================= */

let denuncias = [];
let denunciasVistas = new Set();
let primeiraCargaDenuncias = true;
let avisouErroDenuncias = false;
let filtroDenuncias = "aberta";


function iniciarSinoAdmin() {

    if (typeof isAdmin === "undefined" || !isAdmin) return;

    const area = document.querySelector(".top-actions");

    if (!area || document.getElementById("reportsBell")) return;

    const botao = document.createElement("button");

    botao.className = "icon-button bell-button";
    botao.id = "reportsBell";
    botao.type = "button";
    botao.title = "Denúncias";
    botao.setAttribute("aria-label", "Denúncias");

    botao.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
             stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.7 21a2 2 0 0 1-3.4 0"/>
        </svg>
        <span class="bell-badge" hidden>0</span>
    `;

    area.insertBefore(botao, area.firstChild);

    botao.addEventListener("click", abrirPainelDenuncias);

    carregarDenuncias();

    setInterval(carregarDenuncias, DENUNCIAS_CHECAGEM);

}


async function carregarDenuncias() {

    try {

        const { data, error } = await db
            .from("reports")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(200);

        if (error) throw error;

        denuncias = data;

    } catch (error) {

        console.warn("Denúncias: não consegui carregar.", error);

        if (!avisouErroDenuncias) {
            avisouErroDenuncias = true;
            showToast("Denúncias indisponíveis: " + mensagemErroDenuncia(error), "warning");
        }

        return;

    }


    const abertas = denuncias.filter(item => item.status === "aberta");

    const selo = document.querySelector("#reportsBell .bell-badge");

    if (selo) {
        selo.textContent = abertas.length > 99 ? "99+" : String(abertas.length);
        selo.hidden = abertas.length === 0;
    }


    const novas = abertas.filter(item => !denunciasVistas.has(item.id));

    if (primeiraCargaDenuncias) {

        if (abertas.length) {
            showToast(
                abertas.length === 1
                    ? "Há 1 denúncia aberta. Veja no sino."
                    : `Há ${abertas.length} denúncias abertas. Veja no sino.`,
                "warning"
            );
        }

    } else if (novas.length) {

        showToast(
            novas.length === 1
                ? `Nova denúncia: ${novas[0].room_name || "sem sala"}.`
                : `${novas.length} novas denúncias recebidas.`,
            "warning"
        );

    }

    abertas.forEach(item => denunciasVistas.add(item.id));

    primeiraCargaDenuncias = false;


    if (document.querySelector(".denuncias-overlay")) renderizarDenuncias();

}


function quandoDenuncia(iso) {

    if (!iso) return "";

    return new Date(iso).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    });

}


function abrirPainelDenuncias() {

    if (document.querySelector(".denuncias-overlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "checkup-overlay denuncias-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    overlay.innerHTML = `
        <div class="checkup-card denuncias-card">

            <div class="denuncias-topo">
                <div>
                    <span class="checkup-badge denuncia">Administração</span>
                    <h2>Denúncias</h2>
                </div>
                <button type="button" class="icon-button denuncias-fechar" aria-label="Fechar">✕</button>
            </div>

            <div class="denuncias-abas">
                <button type="button" class="denuncias-aba" data-filtro="aberta">Abertas</button>
                <button type="button" class="denuncias-aba" data-filtro="resolvida">Resolvidas</button>
            </div>

            <div id="denunciasLista"></div>

        </div>
    `;

    document.body.appendChild(overlay);
    document.body.classList.add("checkup-aberto");

    function fechar() {
        overlay.remove();
        if (!document.querySelector(".checkup-overlay")) {
            document.body.classList.remove("checkup-aberto");
        }
    }

    overlay.fecharDenuncia = fechar;

    overlay.querySelector(".denuncias-fechar").addEventListener("click", fechar);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) fechar();
    });

    overlay.querySelectorAll(".denuncias-aba").forEach(aba => {
        aba.addEventListener("click", () => {
            filtroDenuncias = aba.dataset.filtro;
            renderizarDenuncias();
        });
    });

    overlay.querySelector("#denunciasLista").addEventListener("click", event => {

        const botao = event.target.closest("[data-resolver]");

        if (botao) resolverDenuncia(botao.dataset.resolver, botao);

    });

    renderizarDenuncias();

    carregarDenuncias();

}


function renderizarDenuncias() {

    const lista = document.getElementById("denunciasLista");

    if (!lista) return;

    document.querySelectorAll(".denuncias-aba").forEach(aba => {

        const status = aba.dataset.filtro;
        const total = denuncias.filter(item => item.status === status).length;

        aba.classList.toggle("ativa", status === filtroDenuncias);
        aba.textContent = `${status === "aberta" ? "Abertas" : "Resolvidas"} (${total})`;

    });

    const itens = denuncias.filter(item => item.status === filtroDenuncias);

    if (!itens.length) {

        lista.innerHTML = `
            <p class="denuncias-vazio">
                ${filtroDenuncias === "aberta"
                    ? "Nenhuma denúncia aberta. Tudo em ordem!"
                    : "Nenhuma denúncia resolvida ainda."}
            </p>
        `;

        return;

    }

    lista.innerHTML = itens.map(item => `
        <article class="denuncia-item">

            <header>
                <span class="denuncia-tag ${item.context === "checkup" ? "checkup" : "historico"}">
                    ${item.context === "checkup" ? "Check-up" : "Histórico"}
                </span>
                <span class="denuncia-quando">${quandoDenuncia(item.created_at)}</span>
            </header>

            <h4>${escapeHTML(item.room_name || "Sem sala")}</h4>

            <p class="denuncia-msg">${escapeHTML(item.message)}</p>

            <small>
                Enviada por ${escapeHTML(item.reporter_name || item.reporter_email)}
                (${escapeHTML(item.reporter_email)})
                ${item.summary ? "<br>Sobre: " + escapeHTML(item.summary) : ""}
            </small>

            ${item.status === "aberta"
                ? `<button type="button" class="secondary-button" data-resolver="${escapeHTML(item.id)}">
                       ✓ Marcar como resolvida
                   </button>`
                : `<small class="denuncia-resolvida">
                       Resolvida por ${escapeHTML(item.resolved_by || "admin")}
                       em ${quandoDenuncia(item.resolved_at)}
                   </small>`}

        </article>
    `).join("");

}


async function resolverDenuncia(id, botao) {

    botao.disabled = true;

    try {

        const user = await garantirSessao();

        const { error } = await db
            .from("reports")
            .update({
                status: "resolvida",
                resolved_by: user.email,
                resolved_at: new Date().toISOString()
            })
            .eq("id", id);

        if (error) throw error;

        showToast("Denúncia marcada como resolvida.");

        await carregarDenuncias();

    } catch (error) {

        console.error("Erro ao resolver denúncia:", error);

        botao.disabled = false;

        showToast("Não foi possível atualizar: " + mensagemErroDenuncia(error), "error");

    }

}


/* =========================================================
   INICIAR
========================================================= */

function iniciarCheckup() {

    iniciarSinoAdmin();

    if (!getCurrentUser()) return;

    checkupsFeitos = lerCheckupsLocais();

    carregarCheckupsDoBanco().then(() => {
        enviarCheckupsPendentes();
        conferirCheckups();
    });

    setInterval(conferirCheckups, CHECKUP_CHECAGEM);

}


/* =========================================================
   TESTE (para ensaiar a apresentação)
   No console do navegador (F12): checkupDeTeste("inicio") ou
   checkupDeTeste("fim"). Mostra a tela com a sua primeira
   reserva, sem salvar nada.
========================================================= */

function checkupDeTeste(tipo = "inicio") {

    const minha = reservations.find(isMine);

    if (!minha) {
        console.log("Faça uma reserva primeiro para testar.");
        return;
    }

    if (checkupEmAndamento) return;

    mostrarCheckup({ item: minha, tipo, quando: Date.now() }, 1, { teste: true });

}
