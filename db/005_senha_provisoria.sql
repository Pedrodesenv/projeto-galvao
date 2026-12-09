-- Senha provisória: o corretor criado pela Galvão precisa trocar a senha no primeiro acesso.
-- Pode rodar quantas vezes quiser (não apaga nada).
alter table profiles add column if not exists must_change_password boolean not null default false;