/**
 * Corretores parceiros, lidos do banco (tabela brokers + perfil de acesso).
 * A categoria (ga | haus) fica em brokers.tier e é alterada pelo admin em /admin/parceiros.
 */
import "server-only";
import { pool } from "@/lib/db";
import type { Tier } from "@/lib/tier-shared";

export type Partner = {
  id: string;
  name: string;
  cpf: string;
  creci: string;
  email: string;
  phone: string;
  /** yyyy-mm-dd. Ainda não é coletado no cadastro: fica vazio. */
  birthday: string;
  agency: string;
  tier: Tier;
  /** Data da última troca de categoria (ISO) ou vazio. */
  tierChangedAt: string;
  /** Veio do formulário de Primeiro acesso. */
  selfSignup: boolean;
  /** Ainda usa a senha provisória. */
  mustChangePassword: boolean;
  active: boolean;
  createdAt: string;
};

export async function getPartners(): Promise<Partner[]> {
  const { rows } = await pool.query(`
    select b.id, b.full_name, coalesce(b.cpf, '') as cpf, coalesce(b.creci, '') as creci,
           coalesce(b.email, '') as email, coalesce(b.phone, '') as phone, coalesce(b.agency, '') as agency,
           b.tier, b.tier_changed_at, b.created_at,
           coalesce(p.active, b.active, true) as active,
           coalesce(p.must_change_password, false) as must_change,
           exists (select 1 from broker_signups s where lower(s.email) = lower(b.email)) as self_signup
      from brokers b
      left join profiles p on p.id = b.profile_id
     order by b.full_name`);
  return rows.map((r) => ({
    id: String(r.id),
    name: r.full_name ?? "",
    cpf: r.cpf,
    creci: r.creci,
    email: r.email,
    phone: r.phone,
    birthday: "",
    agency: r.agency,
    tier: r.tier === "haus" ? "haus" : "ga",
    tierChangedAt: r.tier_changed_at ? new Date(r.tier_changed_at).toISOString() : "",
    selfSignup: r.self_signup === true,
    mustChangePassword: r.must_change === true,
    active: r.active === true,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : "",
  }));
}