-- =========================================================
-- EXCLUIR CONTA (Conec-ta)
-- Rodar UMA vez no Supabase: menu "SQL Editor" > New query >
-- colar tudo isto > Run.
--
-- O site chama esta função quando a pessoa clica em
-- "Excluir minha conta" nas Configurações. Ela:
--   1. cancela as reservas da pessoa que ainda não começaram
--      (as que já aconteceram, mesmo hoje, continuam no histórico);
--   2. apaga o usuário do login do Supabase.
-- Só funciona para a própria pessoa logada (auth.uid()).
-- =========================================================

create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  meu_email text;
begin
  if auth.uid() is null then
    raise exception 'Não autenticado';
  end if;

  select email into meu_email from auth.users where id = auth.uid();

  -- Reservas que ainda não começaram.
  -- Compara data E horário, no horário de Brasília: uma reserva que já
  -- aconteceu hoje de manhã continua no histórico.
  -- (Antes comparava só a data e apagava também as de hoje que já passaram.)
  delete from public.reservations
   where lower(owner_email) = lower(meu_email)
     and (date::date + start_time::time)
         > (now() at time zone 'America/Sao_Paulo');

  -- Tira da lista de administradores, se estiver nela
  delete from public.admins
   where lower(email) = lower(meu_email);

  -- Apaga o usuário do login
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;
