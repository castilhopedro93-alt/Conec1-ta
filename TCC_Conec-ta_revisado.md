           E.E. ROLDÃO LOPES DE BARROS

CURSO TÉCNICO EM DESENVOLVIMENTO DE SISTEMAS

SISTEMA DE GERENCIAMENTO DE SALAS E RESERVAS Uma solução web para
organizar, visualizar e controlar a utilização de salas em uma
instituição

                  Mike Ryan Ferreira Choquemiza
                  Lucas Chaves dos Santos
                  Fagner Peixoto Lima Fernandes
                 Hugo Ferreira de Jesus dos Santos
                   André Gonçalves dos Santos
                  Pedro Henrique Simieri Castilho




                           São Paulo
                              2026

Mike Ryan Ferreira Choquemiza • Lucas Chaves dos Santos • Fagner Peixoto
Lima Fernandes • Hugo Ferreira de Jesus dos Santos • André Gonçalves dos
Santos • Pedro Henrique Simieri Castilho

SISTEMA DE GERENCIAMENTO DE SALAS E RESERVAS

                                                 Trabalho de Conclusão de Curso apresentado à E.E.
                                                 Roldão Lopes de Barros como requisito parcial para
                                                 conclusão do Curso Técnico em Desenvolvimento de
                                                 Sistemas.




                                               São Paulo
                                                  2026

FOLHA DE APROVAÇÃO

                  SISTEMA DE GERENCIAMENTO DE SALAS E RESERVAS

Trabalho de Conclusão de Curso apresentado ao Curso Técnico em
Desenvolvimento de Sistemas da E.E. Roldão Lopes de Barros.

Aprovado em: / /

                               Professor(a) orientador(a)




                                      Avaliador(a)




                                      Avaliador(a)

AGRADECIMENTOS

Agradecemos aos professores pela orientação e pelos conhecimentos
compartilhados durante o curso. Também agradecemos aos colegas que
apoiaram o desenvolvimento deste trabalho e contribuíram para nossa
formação. "Organizar espaços é também organizar possibilidades." RESUMO
Este Trabalho de Conclusão de Curso apresenta um Sistema de
Gerenciamento de Salas e Reservas para organizar ambientes e horários. A
aplicação utiliza HTML, CSS e JavaScript, com Git e GitHub. O projeto
aplica conhecimentos do curso e pode ser aprimorado com banco de dados,
autenticação e verificação de conflitos. ABSTRACT This final course
project presents a Room and Reservation Management System to organize
spaces and schedules. It uses HTML, CSS, JavaScript, Git, and GitHub.
The project applies course knowledge and may be improved with a
database, authentication, and conflict detection.  SUMÁRIO

RESUMO

1.  INTRODUÇÃO

2.  PROBLEMA IDENTIFICADO

3.  JUSTIFICATIVA

4.  OBJETIVOS

    4.1 Objetivo geral
    .......................................................................................................................................................................................................

    4.2 Objetivos específicos
    ......................................................................................................................................................................................

5.  TECNOLOGIAS UTILIZADAS

    5.1 HTML
    ..........................................................................................................................................................................................................................

    5.2 CSS
    ...............................................................................................................................................................................................................................

    5.3 JavaScript
    ................................................................................................................................................................................................................

    5.4 Git e GitHub
    ..........................................................................................................................................................................................................

6.  DESENVOLVIMENTO DO SISTEMA

7.  FUNCIONALIDADES E ÁREAS DO SISTEMA

    7.1 Tela de acesso e painel inicial
    .................................................................................................................................................................

    7.2 Menu de navegação
    .........................................................................................................................................................................................

    7.3 Área de salas
    .........................................................................................................................................................................................................

    7.4 Agenda de salas
    ..................................................................................................................................................................................................

    7.5 Área de reservas e formulários
    .............................................................................................................................................................

8.  RESULTADOS OBTIDOS

9.  DIFICULDADES ENCONTRADAS

10. CONTRIBUIÇÃO PARA A FORMAÇÃO TÉCNICA

11. LIMITAÇÕES DO PROJETO

12. MELHORIAS FUTURAS

13. EXPERIÊNCIA DO USUÁRIO 14. APLICAÇÕES PRÁTICAS 13

14. CONCLUSÃO

                                                             LISTA DE FIGURAS

Figura 1: Tela de
Login.......................................................................................................................................................................
Figura 2: Diagrama de
Classe............................................................................................................................................................
Figura 3: Diagrama de
Sequência.....................................................................................................................................................
Figura 4: Menu de
Navegação...........................................................................................................................................................
Figura 5: Área de
Salas.......................................................................................................................................................................
Figura 6: Agenda de
Salas...................................................................................................................................................................
Figura
6:MER/DER...............................................................................................................................................................................
1. INTRODUÇÃO Sistemas informatizados ajudam a organizar atividades em
Escolas e faculdades. Este projeto propõe um Sistema de Gerenciamento de
Salas e Reservas, reunindo informações de salas, agendas e reservas.

A ideia surgiu para facilitar a consulta de ambientes e reduzir o uso de
anotações, planilhas e comunicação informal. Também permite aplicar
conhecimentos do Curso Técnico em Desenvolvimento de Sistemas.

2.  PROBLEMA IDENTIFICADO A organização manual pode dispersar
    informações, dificultar consultas e gerar conflitos de horário.
    Registros não centralizados tornam mais lenta a atualização e
    localização de reservas.

O projeto busca apresentar uma alternativa digital para visualizar salas
e reservas em uma interface organizada.

3.  JUSTIFICATIVA Várias outras salas compartilham espaços. Uma
    plataforma organizada facilita consultas e tarefas administrativas,
    além de permitir praticar estruturação, design e interatividade.

4.  OBJETIVOS 4.1 Objetivo geral Desenvolver uma interface web para
    organizar e apresentar informações relacionadas às salas, agendas e
    reservas de uma instituição.

4.2 Objetivos específicos • Identificar dificuldades comuns na
organização de salas e horários.

• Planejar as páginas e áreas principais do sistema.

• Criar uma interface visual simples e intuitiva.

• Organizar informações de salas e reservas em áreas específicas.

• Aplicar conhecimentos técnicos e identificar possibilidades de
melhoria. 5. TECNOLOGIAS UTILIZADAS 5.1 HTML Utilizado para estruturar o
conteúdo das páginas, como títulos, menus, campos, tabelas e seções.

5.2 CSS Responsável pela apresentação visual, incluindo cores, fontes,
espaçamentos, alinhamento e organização dos elementos.

5.3 JavaScript Utilizado para adicionar comportamentos interativos à
interface, conforme as funcionalidades implementadas.

5.4 Git e GitHub O Git auxilia no controle de versões dos arquivos,
enquanto o GitHub permite armazenar e compartilhar o repositório do
projeto.

6.  DESENVOLVIMENTO DO SISTEMA O desenvolvimento começou definindo a
    finalidade do sistema e as informações necessárias. As áreas da
    interface foram planejadas para priorizar navegação simples e
    identidade visual consistente.

A estrutura inclui painel inicial, menu e seções de salas, agenda e
reservas. Formulários e tabelas ajudam a apresentar os dados de forma
clara.

Durante a construção, foram utilizados HTML para estruturar os
elementos, CSS para definir a aparência e JavaScript para implementar
interações previstas no projeto.

7.  FUNCIONALIDADES E ÁREAS DO SISTEMA 7.1 Tela de acesso e painel
    inicial A tela de acesso funciona como entrada visual da plataforma.
    O painel inicial apresenta o login para acessar e serve como ponto
    de partida para navegar pelas áreas disponíveis. A presença de uma
    tela de login não significa, por si só, que exista autenticação
    real. 7.2 Diagrama de classe

Um diagrama de classe descreve o objeto e informações de estruturas
usadas pelo seu aplicativo, fazendo a comunicação com seus usuários. Ele
descreve as informações sem referência a qualquer implementação
específica. Suas classes e relações podem ser implementadas de várias
maneiras, como tabelas de banco de dados.

7.2 Menu de navegação O menu reúne opções para acessar as diferentes
seções, mantendo um padrão visual e facilitando a localização das
informações. 7.3 Área de salas A área de Salas foi planejada para
apresentar os ambientes cadastrados e permitir a consulta das
informações exibidas sobre cada espaço  7.4 Agenda de salas A agenda
organiza visualmente os horários e reservas. A verificação automática de
conflitos é uma possibilidade para uma versão futura, caso seja
implementada uma lógica específica para essa finalidade.

7.5 ÁREA DE RESERVAS E FORMULÀRIOS A área de reservas apresenta os
registros em formato organizado. Os formulários permitem estruturar a
entrada de informações relacionadas às salas e às reservas, conforme os
recursos efetivamente desenvolvidos.

8.  RESULTADOS OBTIDOS Foi organizada uma proposta de aplicação web para
    visualizar salas, agendas e reservas. O projeto demonstrou
    estruturação de páginas e organização visual de informações.

O trabalho também contribuiu para a prática de planejamento,
desenvolvimento e revisão de uma interface.

9.  DIFICULDADES ENCONTRADAS Foi necessário organizar informações,
    definir a disposição dos elementos e manter consistência visual.
    Também separamos recursos de interface de funções que exigem
    programação ou integração adicional.

10. CONTRIBUIÇÃO PARA A FORMAÇÃO TÉCNICA

O projeto aplicou HTML, CSS, JavaScript e controle de versões, além de
estimular trabalho em equipe, planejamento e compreensão do
desenvolvimento web.

11. LIMITAÇÕES DO PROJETO O foco é a interface e a organização visual.
    Armazenamento permanente, autenticação segura e validação de
    conflitos exigem implementação complementar.

12. MELHORIAS FUTURAS • Verificação automática de conflitos de horários.

• Aprimoramento da acessibilidade e adaptação a dispositivos móveis. 
13. EXPERIÊNCIA DO USUÁRIO Textos legíveis e organização consistente.
Menus, tabelas e formulários ajudam a localizar informações.

14. APLICAÇÕES PRÁTICAS O sistema pode ser adaptado a escolas centros de
    treinamento e outros espaços compartilhados. Uma versão completa
    pode apoiar o planejamento por meio de dados centralizados.

15. CONCLUSÃO O Sistema de Gerenciamento de Salas e Reservas explorou
    uma solução web para organizar visualmente ambientes e horários. O
    projeto aplicou conhecimentos do curso e reforçou a importância do
    planejamento e da interface.

Apesar de ser uma proposta inicial, o sistema pode evoluir com recursos
de armazenamento, autenticação e validação de reservas, ampliando sua
utilidade em situações reais.

16. REFERÊNCIAS

MDN WEB DOCS. HTML: Linguagem de Marcação de Hipertexto. Disponível em:
https://developer.mozilla.org/pt-BR/docs/Web/HTML. Acesso em: 9 dez.
2026.

MDN WEB DOCS. CSS: Folhas de Estilo em Cascata. Disponível em:
https://developer.mozilla.org/pt-BR/docs/Web/CSS. Acesso em: 9 dez.
2026.

MDN WEB DOCS. JavaScript. Disponível em:
https://developer.mozilla.org/pt- BR/docs/Web/JavaScript. Acesso em: 9
dez. 2026.

GIT. Documentação oficial do Git. Disponível em:
https://git-scm.com/doc. Acesso em: 9 dez. 2026.

GITHUB. Documentação do GitHub. Disponível em:
https://docs.github.com/pt. Acesso em: 9 dez. 2026.

SUPABASE. Documentação oficial do Supabase. Disponível em:
https://supabase.com/docs. Acesso em: 9 dez. 2026. 17. MER/DER 
