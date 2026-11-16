-- Portal do Corretor Galvão Amorim — esquema inicial (MVP) — Postgres puro (Neon)
-- Níveis contam VENDAS nos últimos 18 meses; pontos vêm de campanhas com prazo.

create extension if not exists "pgcrypto";

-- ───────── Acesso ─────────
create type user_role as enum ('admin', 'comercial', 'corretor');

create table profiles (
  id          text primary key,            -- id do usuário no Better Auth (tabela "user")
  role        user_role not null default 'corretor',
  full_name   text not null,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table brokers (
  id               uuid primary key default gen_random_uuid(),
  profile_id       text unique references profiles(id) on delete set null,
  full_name        text not null,
  email            text not null unique,
  phone            text,
  creci            text,
  datacrazy_id     text unique,   -- chave para atendimentos no CRM (evita duplicidade)
  sienge_id        text unique,   -- chave para vendas no Sienge
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);

-- ───────── Níveis (por nº de vendas na janela) ─────────
create table levels (
  id            smallint primary key,
  name          text not null unique,
  min_sales     int not null check (min_sales >= 0),
  position      smallint not null unique,
  benefits      text[] not null default '{}'
);

create table settings (
  key    text primary key,
  value  jsonb not null
);
insert into settings(key, value) values
  ('level_window_months', '18'),
  ('points_expiry_months', '12');

-- ───────── Vendas (lidas do Sienge, ou importadas por planilha) ─────────
create type sale_source as enum ('sienge', 'planilha', 'manual');
create type sale_status as enum ('valida', 'cancelada');

create table sales (
  id            uuid primary key default gen_random_uuid(),
  broker_id     uuid not null references brokers(id),
  external_id   text,
  source        sale_source not null default 'sienge',
  property      text not null,          -- unidade / empreendimento
  buyer         text,
  sale_date     date not null,
  amount_cents  bigint not null check (amount_cents >= 0),
  commission_cents bigint,
  status        sale_status not null default 'valida',
  created_at    timestamptz not null default now(),
  unique (source, external_id)
);
create index sales_broker_date_idx on sales (broker_id, sale_date desc);

-- ───────── Campanhas, prêmios e pontos ─────────
create table campaigns (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  starts_on     date not null,
  ends_on       date not null,
  goal_points   int not null,
  points_per_sale numeric(10,2),          -- regra a confirmar com a cliente
  points_per_brl  numeric(14,6),          -- alternativa: pontos a cada R$ vendido
  active        boolean not null default true,
  check (ends_on >= starts_on)
);

create table rewards (
  id            uuid primary key default gen_random_uuid(),
  campaign_id   uuid references campaigns(id) on delete set null,
  name          text not null,
  description   text,
  image_url     text,
  points_cost   int not null check (points_cost > 0),
  min_level_id  smallint references levels(id),
  stock         int,                      -- null = ilimitado
  featured      boolean not null default false,
  active        boolean not null default true
);

create type ledger_kind as enum ('ganho', 'troca', 'vencido', 'ajuste');

create table point_ledger (
  id            uuid primary key default gen_random_uuid(),
  broker_id     uuid not null references brokers(id),
  campaign_id   uuid references campaigns(id),
  kind          ledger_kind not null,
  points        int not null,             -- positivo ou negativo
  reason        text,
  sale_id       uuid references sales(id),
  request_id    uuid,
  expires_on    date,
  created_by    text references profiles(id),   -- obrigatório em ajustes manuais
  created_at    timestamptz not null default now(),
  check (kind <> 'ajuste' or created_by is not null)
);
create index ledger_broker_idx on point_ledger (broker_id, created_at desc);

-- ───────── Pedidos de troca ─────────
create type request_status as enum ('novo', 'em_contato', 'concluido', 'cancelado');

create table redemption_requests (
  id            uuid primary key default gen_random_uuid(),
  broker_id     uuid not null references brokers(id),
  reward_id     uuid not null references rewards(id),
  points_cost   int not null,             -- congela o valor no momento do pedido
  status        request_status not null default 'novo',
  notes         text,
  handled_by    text references profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index requests_status_idx on redemption_requests (status, created_at);

-- Ao concluir, desconta os pontos. Cancelado não desconta (reserva é liberada).
create or replace function on_request_status_change() returns trigger as $$
begin
  if new.status = 'concluido' and old.status <> 'concluido' then
    insert into point_ledger (broker_id, kind, points, reason, request_id, created_by)
    values (new.broker_id, 'troca', -new.points_cost, 'Troca concluída', new.id, new.handled_by);
  end if;
  new.updated_at = now();
  return new;
end $$ language plpgsql;

create trigger request_status_change
  before update of status on redemption_requests
  for each row execute function on_request_status_change();

-- ───────── Saldo e nível por corretor ─────────
-- Saldo disponível = pontos válidos (não vencidos) − pontos reservados em pedidos abertos.
create or replace view broker_balance as
select
  b.id as broker_id,
  coalesce(sum(l.points) filter (where l.expires_on is null or l.expires_on >= current_date), 0)::int as total_points,
  coalesce((select sum(r.points_cost) from redemption_requests r
            where r.broker_id = b.id and r.status in ('novo','em_contato')), 0)::int as reserved_points
from brokers b
left join point_ledger l on l.broker_id = b.id
group by b.id;

create or replace view broker_level as
select
  b.id as broker_id,
  count(s.id)::int as valid_sales_in_window,
  coalesce(sum(s.amount_cents), 0)::bigint as vgv_cents,
  (select lv.id from levels lv
    where lv.min_sales <= count(s.id) order by lv.min_sales desc limit 1) as level_id
from brokers b
left join sales s on s.broker_id = b.id and s.status = 'valida'
  and s.sale_date >= (current_date - ((select (value)::int from settings where key = 'level_window_months') || ' months')::interval)
group by b.id;

-- ───────── Auditoria ─────────
create table audit_log (
  id          bigserial primary key,
  actor_id    text references profiles(id),
  action      text not null,
  entity      text not null,
  entity_id   text,
  detail      jsonb,
  created_at  timestamptz not null default now()
);

-- Controle de acesso: feito na aplicação (perfis admin/comercial/corretor), não por RLS.

-- ───────── Dados iniciais (valores das telas; a cliente ainda confirma) ─────────
insert into levels (id, name, min_sales, position, benefits) values
 (1,'Bronze',0,1,'{"Acesso ao CRM","Kit Comercial LAVIE","Onboarding comercial","Treinamento dos empreendimentos","Gestor Comercial LAVIE dedicado","Acesso ao grupo de WhatsApp comercial"}'),
 (2,'Prata',1,2,'{"Abatimento de comissão na aquisição de imóveis","Selo de Parceiro LAVIE","Acesso ao grupo de WhatsApp de ofertas","Treinamento mensal de vendas — Método I.M.O.V.E.L.","Visitas técnicas às obras da LAVIE","Palestra mensal com parceiros LAVIE"}'),
 (3,'Ouro',5,3,'{"Comissão antecipada","Acesso a pré-lançamentos","Condições comerciais diferenciadas","Diagnóstico Comercial — Método I.M.O.V.E.L.","ASM — Assessoria de Viagens","Imersão de Performance Pessoal — PERFORMANCE 360","Imersão de Posicionamento, Marketing e Negócios — IMERSÃO AXIS"}'),
 (4,'Diamante',10,4,'{"Acesso ao Clube LAVIE","Conselho Comercial LAVIE","Método de Venda para Investidores","Acesso prioritário aos pré-lançamentos","Leads qualificados"}');
