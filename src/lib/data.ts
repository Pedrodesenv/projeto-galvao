// Camada de acesso a dados (Postgres). Cada função valida quem está chamando.
import "server-only";
import { pool } from "./db";
import { requireBroker, requireStaff, requireUser } from "./session";
import type { Broker, Campaign, CampaignFull, LedgerEntry, Level, RedemptionRequest, RequestStatus, Reward } from "./types";

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

const BROKER_SQL = `
  select b.id, b.full_name, b.email, coalesce(b.phone,'') as phone, coalesce(b.creci,'') as creci, b.active,
         bl.valid_sales_in_window::int as sales, bl.vgv_cents::text as vgv,
         (select count(*)::int from crm_attendances a where a.broker_id = b.id) as attendances,
         bb.total_points::int as points, bb.reserved_points::int as reserved
    from brokers b
    join broker_level bl on bl.broker_id = b.id
    join broker_balance bb on bb.broker_id = b.id`;

type BrokerRow = { id: string; full_name: string; email: string; phone: string; creci: string; active: boolean; sales: number; vgv: string; attendances: number; points: number; reserved: number };
const toBroker = (r: BrokerRow): Broker => ({
  id: r.id, name: r.full_name, email: r.email, phone: r.phone, creci: r.creci, active: r.active,
  salesInWindow: r.sales, vgvCents: Number(r.vgv), attendances: r.attendances, points: r.points, reserved: r.reserved,
});

export async function getBrokers(): Promise<Broker[]> {
  await requireStaff();
  const { rows } = await pool.query<BrokerRow>(`${BROKER_SQL} order by bl.vgv_cents desc, b.full_name`);
  return rows.map(toBroker);
}

export async function getBroker(id: string): Promise<Broker | null> {
  await requireStaff();
  if (!isUuid(id)) return null;
  const { rows } = await pool.query<BrokerRow>(`${BROKER_SQL} where b.id = $1`, [id]);
  return rows[0] ? toBroker(rows[0]) : null;
}

// Corretor da sessão atual.
export async function getCurrentBroker(): Promise<Broker> {
  const user = await requireBroker();
  const { rows } = await pool.query<BrokerRow>(`${BROKER_SQL} where b.id = $1`, [user.brokerId]);
  return toBroker(rows[0]);
}

export async function getLevels(): Promise<Level[]> {
  await requireUser();
  const { rows } = await pool.query(`select id::int, name, min_sales, benefits from levels order by position`);
  return rows.map((r) => ({ id: r.id, name: r.name, minSales: r.min_sales, benefits: r.benefits }));
}

const REWARD_SQL = `
  select r.id, r.name, coalesce(r.description,'') as description, r.points_cost, coalesce(r.min_level_id,1)::int as min_level_id,
         r.featured, r.active, coalesce(r.image_url,'') as image_url, r.stock, r.campaign_id,
         case when r.stock is null then null
              else greatest(r.stock - (select count(*) from redemption_requests q where q.reward_id = r.id and q.status in ('novo','em_contato')), 0)::int
         end as stock_left
    from rewards r`;

type RewardRow = { id: string; name: string; description: string; points_cost: number; min_level_id: number; featured: boolean; active: boolean; image_url: string; stock: number | null; campaign_id: string | null; stock_left: number | null };
const toReward = (r: RewardRow): Reward => ({
  id: r.id, name: r.name, description: r.description, pointsCost: r.points_cost, minLevelId: r.min_level_id,
  featured: r.featured, active: r.active, imageUrl: r.image_url, stock: r.stock, stockLeft: r.stock_left, campaignId: r.campaign_id,
});

export async function getRewards(): Promise<Reward[]> {
  await requireUser();
  const { rows } = await pool.query<RewardRow>(`${REWARD_SQL} order by r.points_cost, r.name`);
  return rows.map(toReward);
}

export async function getReward(id: string): Promise<Reward | null> {
  await requireStaff();
  if (!isUuid(id)) return null;
  const { rows } = await pool.query<RewardRow>(`${REWARD_SQL} where r.id = $1`, [id]);
  return rows[0] ? toReward(rows[0]) : null;
}

export async function getCampaign(): Promise<Campaign | null> {
  await requireUser();
  const { rows } = await pool.query(
    `select id, name, to_char(starts_on,'YYYY-MM-DD') as starts_on, to_char(ends_on,'YYYY-MM-DD') as ends_on, goal_points
       from campaigns where active order by starts_on desc limit 1`,
  );
  const r = rows[0];
  return r ? { id: r.id, name: r.name, startsOn: r.starts_on, endsOn: r.ends_on, goalPoints: r.goal_points } : null;
}

type CampaignRow = { id: string; name: string; starts_on: string; ends_on: string; goal_points: number; active: boolean };
const toCampaignFull = (r: CampaignRow): CampaignFull => ({ id: r.id, name: r.name, startsOn: r.starts_on, endsOn: r.ends_on, goalPoints: r.goal_points, active: r.active });
const CAMPAIGN_SQL = `select id, name, to_char(starts_on,'YYYY-MM-DD') as starts_on, to_char(ends_on,'YYYY-MM-DD') as ends_on, goal_points, active from campaigns`;

export async function getCampaigns(): Promise<CampaignFull[]> {
  await requireStaff();
  const { rows } = await pool.query<CampaignRow>(`${CAMPAIGN_SQL} order by starts_on desc, name`);
  return rows.map(toCampaignFull);
}

export async function getCampaignById(id: string): Promise<CampaignFull | null> {
  await requireStaff();
  if (!isUuid(id)) return null;
  const { rows } = await pool.query<CampaignRow>(`${CAMPAIGN_SQL} where id = $1`, [id]);
  return rows[0] ? toCampaignFull(rows[0]) : null;
}

const toRequest = (r: { id: string; broker_id: string; reward_id: string; points_cost: number; status: RequestStatus; created_at: Date }): RedemptionRequest => ({
  id: r.id, brokerId: r.broker_id, rewardId: r.reward_id, pointsCost: r.points_cost, status: r.status, createdAt: r.created_at.toISOString(),
});

// Só o número de pedidos novos (menu lateral) — uma consulta leve.
export async function getPendingCount(): Promise<number> {
  await requireStaff();
  const { rows } = await pool.query(`select count(*)::int as n from redemption_requests where status = 'novo'`);
  return rows[0].n;
}

/** Cadastros do /primeiro-acesso que aguardam conferência do CRECI (selo no menu). */
export async function getPendingSignups(): Promise<number> {
  await requireStaff();
  const { rows } = await pool.query(`select count(*)::int as n from broker_signups where status = 'pendente'`);
  return rows[0].n;
}

export type SignupRow = {
  id: string; name: string; email: string; phone: string; creci: string; cpf: string; agency: string;
  /** "pendente" e "recusado" vêm de broker_signups; "aprovado" é corretor com login. */
  status: "pendente" | "aprovado" | "recusado"; tier: "ga" | "haus"; requestedAt: string | null; active: boolean;
};

/** Lista da tela Corretores: cadastros aguardando, recusados e corretores com login. */
export async function getBrokerRoster(): Promise<SignupRow[]> {
  await requireStaff();
  const [sig, brk] = await Promise.all([
    pool.query(
      `select id, full_name, email, phone, creci, cpf, coalesce(agency,'') as agency, status, created_at
         from broker_signups where status in ('pendente','recusado') and profile_id is null order by created_at desc`,
    ),
    pool.query(
      `select id, full_name, email, coalesce(phone,'') as phone, coalesce(creci,'') as creci, coalesce(cpf,'') as cpf,
              coalesce(agency,'') as agency, tier, active, created_at from brokers order by full_name`,
    ),
  ]);
  const waiting: SignupRow[] = sig.rows.map((r) => ({
    id: r.id, name: r.full_name, email: r.email, phone: r.phone, creci: r.creci, cpf: r.cpf, agency: r.agency,
    status: r.status, tier: "ga", requestedAt: r.created_at.toISOString(), active: true,
  }));
  const members: SignupRow[] = brk.rows.map((r) => ({
    id: r.id, name: r.full_name, email: r.email, phone: r.phone, creci: r.creci, cpf: r.cpf, agency: r.agency,
    status: "aprovado", tier: r.tier, requestedAt: r.created_at.toISOString(), active: r.active,
  }));
  return [...waiting.filter((w) => w.status === "pendente"), ...waiting.filter((w) => w.status === "recusado"), ...members];
}

// Todos os pedidos (equipe).
export async function getRequests(): Promise<RedemptionRequest[]> {
  await requireStaff();
  const { rows } = await pool.query(`select id, broker_id, reward_id, points_cost, status, created_at from redemption_requests order by created_at desc`);
  return rows.map(toRequest);
}

// Só os pedidos do corretor logado.
export async function getMyRequests(): Promise<RedemptionRequest[]> {
  const user = await requireBroker();
  const { rows } = await pool.query(
    `select id, broker_id, reward_id, points_cost, status, created_at from redemption_requests where broker_id = $1 order by created_at desc`,
    [user.brokerId],
  );
  return rows.map(toRequest);
}

// Corretor só enxerga o próprio extrato; a equipe enxerga o de qualquer um.
export async function getLedger(brokerId: string): Promise<LedgerEntry[]> {
  const user = await requireUser();
  const target = user.role === "corretor" ? user.brokerId : brokerId;
  if (!target || !isUuid(target)) return [];
  const { rows } = await pool.query(
    `select id, broker_id, kind, points, coalesce(reason,'') as reason, to_char(created_at,'YYYY-MM-DD') as day, to_char(expires_on,'YYYY-MM-DD') as expires_on
       from point_ledger where broker_id = $1 order by created_at desc, id`,
    [target],
  );
  return rows.map((r) => ({ id: r.id, brokerId: r.broker_id, kind: r.kind, points: r.points, reason: r.reason, date: r.day, expiresOn: r.expires_on ?? undefined }));
}

export function levelFor(salesInWindow: number, all: Level[]): Level {
  return [...all].sort((a, b) => b.minSales - a.minSales).find((l) => l.minSales <= salesInWindow) ?? all[0];
}

export function availablePoints(b: Broker) { return b.points - b.reserved; }

export const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const dateBR = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" });

export const brlCompact = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 });

export const pts = (n: number) => `${n} ${n === 1 ? "pt" : "pts"}`;