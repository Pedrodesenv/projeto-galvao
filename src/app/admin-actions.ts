"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hashPassword } from "better-auth/crypto";
import type { PoolClient } from "pg";
import { pool } from "@/lib/db";
import { requireAdmin, requireCommercial } from "@/lib/session";
import { STAFF_ROLES, type StaffRole } from "@/lib/access";
import { isValidCpf, onlyDigits } from "@/lib/cadastro-rules";

export type FormState = { ok: boolean; error?: string; message?: string; tempPassword?: string; brokerId?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const bool = (f: FormData, k: string) => f.get(k) === "on";
/** Número inteiro opcional: "" vira null; texto inválido vira NaN. */
const optInt = (f: FormData, k: string) => { const v = str(f, k); return v === "" ? null : /^-?\d+$/.test(v) ? Number(v) : NaN; };

/** Senha provisória legível (sem caracteres que se confundem: 0/O, 1/l/I). */
function tempPassword() {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return Array.from(randomBytes(12), (b) => alphabet[b % alphabet.length]).join("");
}

async function audit(db: PoolClient, actorId: string, action: string, entity: string, entityId: string, detail: unknown) {
  await db.query(
    `insert into audit_log (actor_id, action, entity, entity_id, detail) values ($1,$2,$3,$4,$5)`,
    [actorId, action, entity, entityId, JSON.stringify(detail)],
  );
}

const isUnique = (e: unknown) => (e as { code?: string })?.code === "23505";

// ───────────────────────── Corretores ─────────────────────────

export async function createBroker(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireCommercial();
  const name = str(f, "name"), email = str(f, "email").toLowerCase(), phone = str(f, "phone"), creci = str(f, "creci").toUpperCase();
  const cpf = onlyDigits(str(f, "cpf"));
  if (name.length < 3) return { ok: false, error: "Informe o nome completo." };
  if (!EMAIL.test(email)) return { ok: false, error: "E-mail inválido." };
  if (cpf && !isValidCpf(cpf)) return { ok: false, error: "CPF inválido." };

  const password = tempPassword();
  const hash = await hashPassword(password);
  const db = await pool.connect();
  let brokerId = "";
  try {
    await db.query("begin");
    const id = randomUUID();
    await db.query(`insert into "user"(id, name, email, "emailVerified") values ($1,$2,$3,true)`, [id, name, email]);
    await db.query(`insert into "account"(id, "accountId", "providerId", "userId", password) values ($1,$2,'credential',$2,$3)`, [randomUUID(), id, hash]);
    await db.query(`insert into profiles(id, role, full_name) values ($1,'corretor',$2)`, [id, name]);
    const b = await db.query(
      `insert into brokers(profile_id, full_name, email, creci, phone, cpf) values ($1,$2,$3,$4,$5,$6) returning id`,
      [id, name, email, creci || null, phone || null, cpf || null],
    );
    brokerId = b.rows[0].id;
    await audit(db, user.id, "corretor_criado", "broker", brokerId, { name, email });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    if (isUnique(e)) return { ok: false, error: "Já existe um usuário com esse e-mail ou CPF." };
    console.error("createBroker", e);
    return { ok: false, error: "Não foi possível cadastrar. Tente de novo." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  return { ok: true, brokerId, tempPassword: password, message: `${name} foi cadastrado.` };
}

export async function updateBroker(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireCommercial();
  const id = str(f, "id"), name = str(f, "name"), email = str(f, "email").toLowerCase(), phone = str(f, "phone"), creci = str(f, "creci");
  const cpf = onlyDigits(str(f, "cpf"));
  if (cpf && !isValidCpf(cpf)) return { ok: false, error: "CPF inválido." };
  if (!UUID.test(id)) return { ok: false, error: "Corretor inválido." };
  if (name.length < 3) return { ok: false, error: "Informe o nome completo." };
  if (!EMAIL.test(email)) return { ok: false, error: "E-mail inválido." };

  const db = await pool.connect();
  try {
    await db.query("begin");
    const cur = (await db.query(`select profile_id from brokers where id = $1 for update`, [id])).rows[0];
    if (!cur) { await db.query("rollback"); return { ok: false, error: "Corretor não encontrado." }; }
    await db.query(`update brokers set full_name = $2, email = $3, phone = $4, creci = $5 where id = $1`, [id, name, email, phone || null, creci || null]);
    if (cpf) await db.query(`update brokers set cpf = $2 where id = $1`, [id, cpf]);
    if (cur.profile_id) {
      await db.query(`update profiles set full_name = $2 where id = $1`, [cur.profile_id, name]);
      await db.query(`update "user" set name = $2, email = $3, "updatedAt" = now() where id = $1`, [cur.profile_id, name, email]);
    }
    await audit(db, user.id, "corretor_editado", "broker", id, { name, email, phone, creci });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    if (isUnique(e)) return { ok: false, error: "Já existe um usuário com esse e-mail." };
    console.error("updateBroker", e);
    return { ok: false, error: "Não foi possível salvar. Tente de novo." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Dados salvos." };
}

/** Ativa ou desativa o acesso. Desativar também derruba as sessões abertas. */
export async function setBrokerActive(brokerId: string, active: boolean): Promise<FormState> {
  const user = await requireCommercial();
  if (!UUID.test(brokerId)) return { ok: false, error: "Corretor inválido." };
  const db = await pool.connect();
  try {
    await db.query("begin");
    const cur = (await db.query(`select profile_id from brokers where id = $1 for update`, [brokerId])).rows[0];
    if (!cur) { await db.query("rollback"); return { ok: false, error: "Corretor não encontrado." }; }
    await db.query(`update brokers set active = $2 where id = $1`, [brokerId, active]);
    if (cur.profile_id) {
      await db.query(`update profiles set active = $2 where id = $1`, [cur.profile_id, active]);
      if (!active) await db.query(`delete from "session" where "userId" = $1`, [cur.profile_id]);
    }
    await audit(db, user.id, active ? "corretor_reativado" : "corretor_desativado", "broker", brokerId, {});
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("setBrokerActive", e);
    return { ok: false, error: "Não foi possível alterar o acesso." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Admin gera uma senha provisória nova (mostrada uma única vez) e derruba as sessões do corretor. */
export async function resetBrokerPassword(brokerId: string): Promise<FormState> {
  const user = await requireAdmin();
  if (!UUID.test(brokerId)) return { ok: false, error: "Corretor inválido." };
  const password = tempPassword();
  const hash = await hashPassword(password);
  const db = await pool.connect();
  try {
    await db.query("begin");
    const cur = (await db.query(`select profile_id from brokers where id = $1`, [brokerId])).rows[0];
    if (!cur?.profile_id) { await db.query("rollback"); return { ok: false, error: "Este corretor não tem acesso cadastrado." }; }
    const upd = await db.query(`update "account" set password = $2, "updatedAt" = now() where "userId" = $1 and "providerId" = 'credential'`, [cur.profile_id, hash]);
    if (!upd.rowCount) { await db.query("rollback"); return { ok: false, error: "Login do corretor não encontrado." }; }
    await db.query(`delete from "session" where "userId" = $1`, [cur.profile_id]);
    await audit(db, user.id, "senha_redefinida", "broker", brokerId, {});
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("resetBrokerPassword", e);
    return { ok: false, error: "Não foi possível redefinir a senha." };
  } finally {
    db.release();
  }
  return { ok: true, tempPassword: password };
}

/** Crédito ou débito manual de pontos, com motivo obrigatório e registro de quem fez. */
export async function adjustPoints(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const brokerId = str(f, "brokerId");
  const points = optInt(f, "points");
  const reason = str(f, "reason");
  if (!UUID.test(brokerId)) return { ok: false, error: "Corretor inválido." };
  if (points === null || Number.isNaN(points) || points === 0) return { ok: false, error: "Informe a quantidade de pontos (positivo para creditar, negativo para debitar)." };
  if (Math.abs(points) > 100000) return { ok: false, error: "Quantidade acima do limite permitido (100.000)." };
  if (reason.length < 5) return { ok: false, error: "Explique o motivo do ajuste (mínimo 5 letras)." };
  if (reason.length > 200) return { ok: false, error: "O motivo pode ter no máximo 200 caracteres." };

  const db = await pool.connect();
  try {
    await db.query("begin");
    const b = (await db.query(`select id from brokers where id = $1 for update`, [brokerId])).rows[0];
    if (!b) { await db.query("rollback"); return { ok: false, error: "Corretor não encontrado." }; }
    if (points < 0) {
      const bal = (await db.query(`select total_points from broker_balance where broker_id = $1`, [brokerId])).rows[0];
      if (bal.total_points + points < 0) { await db.query("rollback"); return { ok: false, error: `O corretor tem ${bal.total_points} pts. Não dá para debitar ${-points}.` }; }
    }
    const led = await db.query(
      `insert into point_ledger (broker_id, kind, points, reason, created_by) values ($1,'ajuste',$2,$3,$4) returning id`,
      [brokerId, points, reason, user.id],
    );
    await audit(db, user.id, "pontos_ajustados", "broker", brokerId, { points, reason, ledgerId: led.rows[0].id });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("adjustPoints", e);
    return { ok: false, error: "Não foi possível registrar o ajuste." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: points > 0 ? `${points} pts creditados.` : `${-points} pts debitados.` };
}

// ───────────────────────── Prêmios ─────────────────────────

export async function saveReward(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const id = str(f, "id");
  const name = str(f, "name"), description = str(f, "description"), imageUrl = str(f, "imageUrl");
  const cost = optInt(f, "pointsCost"), level = optInt(f, "minLevelId"), stock = optInt(f, "stock");
  const campaignId = str(f, "campaignId");
  const featured = bool(f, "featured"), active = bool(f, "active");

  if (name.length < 3) return { ok: false, error: "Informe o nome do prêmio." };
  if (description.length > 500) return { ok: false, error: "A descrição pode ter no máximo 500 caracteres." };
  if (cost === null || Number.isNaN(cost) || cost < 1 || cost > 1_000_000) return { ok: false, error: "Informe o valor em pontos (número inteiro maior que zero)." };
  if (level === null || Number.isNaN(level)) return { ok: false, error: "Escolha o nível mínimo." };
  if (stock !== null && (Number.isNaN(stock) || stock < 0 || stock > 100000)) return { ok: false, error: "Estoque inválido. Deixe em branco para ilimitado." };
  if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) return { ok: false, error: "O link da foto precisa começar com http:// ou https://." };
  if (imageUrl.length > 500) return { ok: false, error: "Link da foto muito longo." };
  if (id && !UUID.test(id)) return { ok: false, error: "Prêmio inválido." };
  if (campaignId && !UUID.test(campaignId)) return { ok: false, error: "Campanha inválida." };

  const db = await pool.connect();
  try {
    await db.query("begin");
    const lv = await db.query(`select 1 from levels where id = $1`, [level]);
    if (!lv.rowCount) { await db.query("rollback"); return { ok: false, error: "Nível inválido." }; }
    const vals = [name, description || null, imageUrl || null, cost, level, stock, featured, active, campaignId || null];
    let rid = id;
    if (id) {
      const upd = await db.query(
        `update rewards set name=$2, description=$3, image_url=$4, points_cost=$5, min_level_id=$6, stock=$7, featured=$8, active=$9, campaign_id=$10 where id=$1`,
        [id, ...vals],
      );
      if (!upd.rowCount) { await db.query("rollback"); return { ok: false, error: "Prêmio não encontrado." }; }
    } else {
      const ins = await db.query(
        `insert into rewards (name, description, image_url, points_cost, min_level_id, stock, featured, active, campaign_id) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
        vals,
      );
      rid = ins.rows[0].id;
    }
    await audit(db, user.id, id ? "premio_editado" : "premio_criado", "reward", rid, { name, cost, level, stock, active });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    if ((e as { code?: string }).code === "23503") return { ok: false, error: "Campanha não encontrada." };
    console.error("saveReward", e);
    return { ok: false, error: "Não foi possível salvar o prêmio." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/portal", "layout");
  redirect("/admin/catalogo");
}

export async function setRewardActive(rewardId: string, active: boolean): Promise<FormState> {
  const user = await requireAdmin();
  if (!UUID.test(rewardId)) return { ok: false, error: "Prêmio inválido." };
  const db = await pool.connect();
  try {
    await db.query("begin");
    const upd = await db.query(`update rewards set active = $2 where id = $1`, [rewardId, active]);
    if (!upd.rowCount) { await db.query("rollback"); return { ok: false, error: "Prêmio não encontrado." }; }
    await audit(db, user.id, active ? "premio_ativado" : "premio_desativado", "reward", rewardId, {});
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("setRewardActive", e);
    return { ok: false, error: "Não foi possível alterar o prêmio." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/portal", "layout");
  return { ok: true };
}

// ───────────────────────── Campanhas ─────────────────────────

export async function saveCampaign(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const id = str(f, "id"), name = str(f, "name"), startsOn = str(f, "startsOn"), endsOn = str(f, "endsOn");
  const goal = optInt(f, "goalPoints");
  const active = bool(f, "active");

  if (name.length < 3) return { ok: false, error: "Informe o nome da campanha." };
  if (!DAY.test(startsOn) || !DAY.test(endsOn)) return { ok: false, error: "Informe as datas de início e fim." };
  if (endsOn < startsOn) return { ok: false, error: "A data de fim não pode ser antes do início." };
  if (goal === null || Number.isNaN(goal) || goal < 1 || goal > 10_000_000) return { ok: false, error: "Informe a meta de pontos (número inteiro maior que zero)." };
  if (id && !UUID.test(id)) return { ok: false, error: "Campanha inválida." };

  const db = await pool.connect();
  try {
    await db.query("begin");
    let cid = id;
    if (id) {
      const upd = await db.query(`update campaigns set name=$2, starts_on=$3, ends_on=$4, goal_points=$5, active=$6 where id=$1`, [id, name, startsOn, endsOn, goal, active]);
      if (!upd.rowCount) { await db.query("rollback"); return { ok: false, error: "Campanha não encontrada." }; }
    } else {
      const ins = await db.query(`insert into campaigns (name, starts_on, ends_on, goal_points, active) values ($1,$2,$3,$4,$5) returning id`, [name, startsOn, endsOn, goal, active]);
      cid = ins.rows[0].id;
    }
    await audit(db, user.id, id ? "campanha_editada" : "campanha_criada", "campaign", cid, { name, startsOn, endsOn, goal, active });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("saveCampaign", e);
    return { ok: false, error: "Não foi possível salvar a campanha." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/portal", "layout");
  redirect("/admin/campanhas");
}

export async function setCampaignActive(campaignId: string, active: boolean): Promise<FormState> {
  const user = await requireAdmin();
  if (!UUID.test(campaignId)) return { ok: false, error: "Campanha inválida." };
  const db = await pool.connect();
  try {
    await db.query("begin");
    const upd = await db.query(`update campaigns set active = $2 where id = $1`, [campaignId, active]);
    if (!upd.rowCount) { await db.query("rollback"); return { ok: false, error: "Campanha não encontrada." }; }
    await audit(db, user.id, active ? "campanha_ativada" : "campanha_encerrada", "campaign", campaignId, {});
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("setCampaignActive", e);
    return { ok: false, error: "Não foi possível alterar a campanha." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/portal", "layout");
  return { ok: true };
}


// ───────────────────────── Cadastros pelo portal e faixa (GA / Haus) ─────────────────────────

/** Aprova um cadastro do /primeiro-acesso: cria o login com senha provisória (mostrada uma única vez). */
export async function approveSignup(signupId: string): Promise<FormState> {
  const user = await requireCommercial();
  if (!UUID.test(signupId)) return { ok: false, error: "Cadastro inválido." };
  const password = tempPassword();
  const hash = await hashPassword(password);
  const db = await pool.connect();
  try {
    await db.query("begin");
    const s = (await db.query(`select * from broker_signups where id = $1 for update`, [signupId])).rows[0];
    if (!s) { await db.query("rollback"); return { ok: false, error: "Cadastro não encontrado." }; }
    if (s.status !== "pendente") { await db.query("rollback"); return { ok: false, error: "Este cadastro já foi analisado." }; }
    const id = randomUUID();
    await db.query(`insert into "user"(id, name, email, "emailVerified") values ($1,$2,$3,true)`, [id, s.full_name, s.email]);
    await db.query(`insert into "account"(id, "accountId", "providerId", "userId", password) values ($1,$2,'credential',$2,$3)`, [randomUUID(), id, hash]);
    await db.query(`insert into profiles(id, role, full_name, must_change_password) values ($1,'corretor',$2,true)`, [id, s.full_name]);
    const b = await db.query(
      `insert into brokers(profile_id, full_name, email, creci, phone, cpf, agency, tier) values ($1,$2,$3,$4,$5,$6,$7,'ga') returning id`,
      [id, s.full_name, s.email, s.creci, s.phone, s.cpf, s.agency],
    );
    await db.query(`update broker_signups set status = 'aprovado', profile_id = $2, reviewed_by = $3, reviewed_at = now() where id = $1`, [signupId, id, user.id]);
    await audit(db, user.id, "cadastro_aprovado", "broker", b.rows[0].id, { email: s.email });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    if (isUnique(e)) return { ok: false, error: "Já existe um usuário com esse e-mail ou CPF." };
    console.error("approveSignup", e);
    return { ok: false, error: "Não foi possível aprovar. Tente de novo." };
  } finally {
    db.release();
  }
  // Sem revalidatePath: a lista só atualiza quando a equipe fecha o aviso com a senha (veja RosterActions).
  return { ok: true, tempPassword: password, message: "Cadastro aprovado. Envie o acesso ao corretor." };
}

export async function rejectSignup(signupId: string): Promise<FormState> {
  const user = await requireCommercial();
  if (!UUID.test(signupId)) return { ok: false, error: "Cadastro inválido." };
  const r = await pool.query(
    `update broker_signups set status = 'recusado', reviewed_by = $2, reviewed_at = now() where id = $1 and status = 'pendente' returning id`,
    [signupId, user.id],
  );
  if (!r.rowCount) return { ok: false, error: "Este cadastro já foi analisado." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Promove para Parceiro Haus ou volta para Parceiro GA. */
export async function setBrokerTier(brokerId: string, tier: "ga" | "haus"): Promise<FormState> {
  const user = await requireCommercial();
  if (!UUID.test(brokerId) || (tier !== "ga" && tier !== "haus")) return { ok: false, error: "Dados inválidos." };
  const db = await pool.connect();
  try {
    await db.query("begin");
    const r = await db.query(`update brokers set tier = $2, tier_changed_at = now(), tier_changed_by = $3 where id = $1 returning id`, [brokerId, tier, user.id]);
    if (!r.rowCount) { await db.query("rollback"); return { ok: false, error: "Corretor não encontrado." }; }
    await audit(db, user.id, "faixa_alterada", "broker", brokerId, { tier });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("setBrokerTier", e);
    return { ok: false, error: "Não foi possível alterar." };
  } finally {
    db.release();
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

// ───────────────────────── Equipe (usuários e permissões) ─────────────────────────

export async function createStaffUser(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const name = str(f, "name"), email = str(f, "email").toLowerCase(), role = str(f, "role") as StaffRole;
  if (name.length < 3) return { ok: false, error: "Informe o nome completo." };
  if (!EMAIL.test(email)) return { ok: false, error: "E-mail inválido." };
  if (!STAFF_ROLES.includes(role)) return { ok: false, error: "Escolha o perfil." };
  const password = tempPassword();
  const hash = await hashPassword(password);
  const db = await pool.connect();
  try {
    await db.query("begin");
    const id = randomUUID();
    await db.query(`insert into "user"(id, name, email, "emailVerified") values ($1,$2,$3,true)`, [id, name, email]);
    await db.query(`insert into "account"(id, "accountId", "providerId", "userId", password) values ($1,$2,'credential',$2,$3)`, [randomUUID(), id, hash]);
    await db.query(`insert into profiles(id, role, full_name, must_change_password) values ($1,$2,$3,true)`, [id, role, name]);
    await audit(db, user.id, "usuario_criado", "profile", id, { email, role });
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    if (isUnique(e)) return { ok: false, error: "Já existe um usuário com esse e-mail." };
    console.error("createStaffUser", e);
    return { ok: false, error: "Não foi possível criar o usuário." };
  } finally {
    db.release();
  }
  revalidatePath("/admin/usuarios");
  return { ok: true, tempPassword: password, message: `${name} foi cadastrado como ${role}.` };
}

/** Muda o perfil ou desativa um membro da equipe. Ninguém altera a si mesmo (evita ficar sem administrador). */
export async function updateStaffUser(profileId: string, patch: { role?: StaffRole; active?: boolean }): Promise<FormState> {
  const user = await requireAdmin();
  if (!UUID.test(profileId) && !/^[\w-]{10,}$/.test(profileId)) return { ok: false, error: "Usuário inválido." };
  if (profileId === user.id) return { ok: false, error: "Você não pode alterar o próprio acesso." };
  if (patch.role && !STAFF_ROLES.includes(patch.role)) return { ok: false, error: "Perfil inválido." };
  const db = await pool.connect();
  try {
    await db.query("begin");
    const cur = (await db.query(`select role from profiles where id = $1 for update`, [profileId])).rows[0];
    if (!cur || cur.role === "corretor") { await db.query("rollback"); return { ok: false, error: "Usuário da equipe não encontrado." }; }
    if (patch.role) await db.query(`update profiles set role = $2 where id = $1`, [profileId, patch.role]);
    if (patch.active !== undefined) {
      await db.query(`update profiles set active = $2 where id = $1`, [profileId, patch.active]);
      if (!patch.active) await db.query(`delete from "session" where "userId" = $1`, [profileId]);
    }
    await audit(db, user.id, "usuario_alterado", "profile", profileId, patch);
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("updateStaffUser", e);
    return { ok: false, error: "Não foi possível salvar." };
  } finally {
    db.release();
  }
  revalidatePath("/admin/usuarios");
  return { ok: true };
}
