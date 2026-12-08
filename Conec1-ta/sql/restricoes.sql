-- =========================================================
-- RESTRIÇÕES DAS TABELAS (Conec-ta)
-- Rodar UMA vez no Supabase: SQL Editor > New query > colar > Run.
-- =========================================================

-- Cada sala tem um número único: o banco recusa duas salas com o
-- mesmo número, mesmo que alguém tente gravar sem passar pelo site.
alter table public.rooms
  add constraint rooms_number_unique unique (number);

-- Observação sobre reservations.room -> rooms.id:
-- a relação é 1 sala -> N reservas, mas NÃO há chave estrangeira.
-- Quando uma sala é excluída, as reservas antigas dela continuam
-- guardadas (com room_name) para o histórico seguir legível.
-- Para criar a FK seria preciso decidir o que fazer com essas
-- reservas antigas (ex.: on delete set null).
