-- =========================================================
-- IMPEDIR RESERVAS COM HORÁRIO SOBREPOSTO (Conec-ta)
-- Rodar UMA vez no Supabase: menu "SQL Editor" > New query >
-- colar tudo isto > Run.
--
-- Por quê: a checagem de conflito do site (findConflict) roda no
-- navegador, com a lista carregada ao abrir a página. Se duas pessoas
-- reservarem a mesma sala no mesmo horário ao mesmo tempo, as duas
-- veem a sala livre. Este gatilho faz o próprio BANCO recusar a
-- segunda reserva.
--
-- Como funciona, antes de gravar cada reserva:
--   1. confere se o fim é depois do início e se o número de
--      participantes cabe na capacidade da sala;
--   2. trava a combinação sala + dia (pg_advisory_xact_lock): duas
--      gravações para a mesma sala e dia esperam uma pela outra;
--   3. procura outra reserva da mesma sala e dia que se sobreponha
--      (início novo < fim existente E fim novo > início existente).
--      Horários colados (10h-12h e 12h-13h) são permitidos.
-- Se houver conflito, o banco recusa e o site mostra o erro.
-- =========================================================

create or replace function public.impedir_conflito_reserva()
returns trigger
language plpgsql
security definer          -- enxerga as reservas de todos, mesmo com RLS
set search_path = public
as $$
declare
  capacidade_sala int;
begin
  if new.start_time::time >= new.end_time::time then
    raise exception 'O horário de término precisa ser depois do início.';
  end if;

  -- Capacidade: participantes não podem passar da capacidade da sala
  select capacity into capacidade_sala from public.rooms where id = new.room;
  if capacidade_sala is not null and coalesce(new.participants, 0) > capacidade_sala then
    raise exception 'A sala comporta até % pessoas.', capacidade_sala
      using errcode = '23514';
  end if;

  perform pg_advisory_xact_lock(
    hashtext(new.room::text || '|' || new.date::date::text)
  );

  if exists (
    select 1
      from public.reservations r
     where r.id <> new.id
       and r.room = new.room
       and r.date::date = new.date::date
       and r.start_time::time < new.end_time::time
       and r.end_time::time   > new.start_time::time
  ) then
    raise exception 'Conflito de horário: essa sala já está reservada nesse período.'
      using errcode = '23P01';
  end if;

  return new;
end;
$$;

drop trigger if exists impedir_conflito_reserva on public.reservations;

create trigger impedir_conflito_reserva
before insert or update on public.reservations
for each row execute function public.impedir_conflito_reserva();


-- ---------------------------------------------------------
-- (Opcional) Antes de ativar: lista conflitos que JÁ existem.
-- Se aparecer alguma linha, resolva essas reservas primeiro.
-- ---------------------------------------------------------
-- select a.id, b.id, a.room, a.date, a.start_time, a.end_time, b.start_time, b.end_time
--   from public.reservations a
--   join public.reservations b
--     on a.room = b.room and a.date::date = b.date::date and a.id < b.id
--    and a.start_time::time < b.end_time::time
--    and a.end_time::time   > b.start_time::time;
