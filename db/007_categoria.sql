-- Categoria do corretor no programa (Parceiro GA até a primeira venda; depois Parceiro Haus).
-- A promoção é feita pelo admin em /admin/parceiros.
alter table brokers add column if not exists tier text not null default 'ga';
alter table brokers add column if not exists tier_changed_at timestamptz;
alter table brokers add column if not exists tier_changed_by text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'brokers_tier_check') then
    alter table brokers add constraint brokers_tier_check check (tier in ('ga', 'haus'));
  end if;
end $$;
create index if not exists brokers_tier_idx on brokers (tier);