-- Pedidos de cadastro feitos pelo próprio corretor em /primeiro-acesso.
-- A equipe confere o CRECI e aprova no painel (/admin/cadastros); a aprovação cria o login com senha provisória.
-- Pode rodar quantas vezes quiser (não apaga nada).
create table if not exists broker_signups (
  id                     uuid primary key default gen_random_uuid(),
  full_name              text not null,
  cpf                    text not null,
  creci                  text not null,
  email                  text not null,
  phone                  text not null,
  agency                 text,
  accepted_rules_version text not null,
  accepted_rules_at      timestamptz not null default now(),
  lgpd_consent_at        timestamptz not null default now(),
  status                 text not null default 'pendente' check (status in ('pendente', 'aprovado', 'recusado')),
  reviewed_by            text,
  reviewed_at            timestamptz,
  profile_id             text,
  created_at             timestamptz not null default now()
);
create unique index if not exists broker_signups_cpf_pendente on broker_signups (cpf) where status = 'pendente';
create index if not exists broker_signups_status_idx on broker_signups (status, created_at desc);

-- Dados que o cadastro traz e que o corretor passa a ter.
alter table brokers add column if not exists cpf text;
alter table brokers add column if not exists agency text;