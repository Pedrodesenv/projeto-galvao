-- Atendimentos vindos do CRM (Datacrazy). external_id evita contar o mesmo atendimento duas vezes.
create table crm_attendances (
  id           uuid primary key default gen_random_uuid(),
  broker_id    uuid not null references brokers(id) on delete cascade,
  external_id  text unique,
  occurred_on  date not null default current_date,
  created_at   timestamptz not null default now()
);
create index crm_attendances_broker_idx on crm_attendances (broker_id);
