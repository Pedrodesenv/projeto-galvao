"use server";

import { pool } from "@/lib/db";
import { requireBroker, requireCommercial } from "@/lib/session";
import type { RequestStatus } from "@/lib/types";

export type Result = { ok: true } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Corretor solicita a troca de um prêmio. Os pontos ficam reservados até a equipe concluir ou cancelar. */
export async function requestReward(rewardId: string): Promise<Result> {
  const user = await requireBroker();
  if (!UUID.test(rewardId)) return { ok: false, error: "Prêmio inválido." };

  const db = await pool.connect();
  try {
    await db.query("begin");
    // Trava o corretor: dois cliques seguidos não geram dois pedidos nem gastam o mesmo saldo duas vezes.
    await db.query("select id from brokers where id = $1 for update", [user.brokerId]);

    const reward = (await db.query(`select id, points_cost, min_level_id, active, stock from rewards where id = $1 for update`, [rewardId])).rows[0];
    if (!reward || !reward.active) { await db.query("rollback"); return { ok: false, error: "Este prêmio não está disponível." }; }
    if (reward.stock !== null) {
      const open = Number((await db.query(`select count(*)::int as n from redemption_requests where reward_id = $1 and status in ('novo','em_contato')`, [rewardId])).rows[0].n);
      if (reward.stock - open <= 0) { await db.query("rollback"); return { ok: false, error: "Este prêmio está esgotado no momento." }; }
    }

    const dup = await db.query(
      `select 1 from redemption_requests where broker_id = $1 and reward_id = $2 and status in ('novo','em_contato')`,
      [user.brokerId, rewardId],
    );
    if (dup.rowCount) { await db.query("rollback"); return { ok: false, error: "Você já tem um pedido aberto para este prêmio." }; }

    const lvl = (await db.query(`select level_id from broker_level where broker_id = $1`, [user.brokerId])).rows[0];
    if (reward.min_level_id && Number(lvl?.level_id ?? 0) < reward.min_level_id) {
      await db.query("rollback"); return { ok: false, error: "Seu nível ainda não dá acesso a este prêmio." };
    }

    const bal = (await db.query(`select total_points, reserved_points from broker_balance where broker_id = $1`, [user.brokerId])).rows[0];
    if (bal.total_points - bal.reserved_points < reward.points_cost) {
      await db.query("rollback"); return { ok: false, error: "Pontos insuficientes." };
    }

    const req = await db.query(
      `insert into redemption_requests (broker_id, reward_id, points_cost) values ($1,$2,$3) returning id`,
      [user.brokerId, rewardId, reward.points_cost],
    );
    await db.query(`insert into audit_log (actor_id, action, entity, entity_id, detail) values ($1,'troca_solicitada','redemption_request',$2,$3)`,
      [user.id, req.rows[0].id, JSON.stringify({ rewardId, points: reward.points_cost })]);
    await db.query("commit");
    return { ok: true };
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("requestReward", e);
    return { ok: false, error: "Não foi possível enviar o pedido. Tente de novo." };
  } finally {
    db.release();
  }
}

const NEXT: Record<RequestStatus, RequestStatus[]> = {
  novo: ["em_contato", "cancelado"],
  em_contato: ["concluido", "cancelado"],
  concluido: [],
  cancelado: [],
};

/** Equipe muda o status de um pedido. Concluir desconta os pontos (trigger do banco); cancelar libera a reserva. */
export async function setRequestStatus(requestId: string, next: RequestStatus): Promise<Result> {
  const user = await requireCommercial();
  if (!UUID.test(requestId) || !(next in NEXT)) return { ok: false, error: "Pedido inválido." };

  const db = await pool.connect();
  try {
    await db.query("begin");
    const req = (await db.query(`select broker_id, reward_id, points_cost, status from redemption_requests where id = $1 for update`, [requestId])).rows[0];
    if (!req) { await db.query("rollback"); return { ok: false, error: "Pedido não encontrado." }; }
    if (!NEXT[req.status as RequestStatus].includes(next)) {
      await db.query("rollback"); return { ok: false, error: "Esse pedido não pode mudar para esse status." };
    }
    if (next === "concluido") {
      const bal = (await db.query(`select total_points from broker_balance where broker_id = $1`, [req.broker_id])).rows[0];
      if (bal.total_points < req.points_cost) { await db.query("rollback"); return { ok: false, error: "O corretor não tem mais pontos suficientes (podem ter vencido)." }; }
      // Estoque: baixa 1 unidade ao concluir (se o prêmio tem estoque controlado).
      const rw = (await db.query(`select stock from rewards where id = $1 for update`, [req.reward_id])).rows[0];
      if (rw && rw.stock !== null) {
        if (rw.stock <= 0) { await db.query("rollback"); return { ok: false, error: "Sem estoque deste prêmio. Ajuste o estoque no catálogo antes de concluir." }; }
        await db.query(`update rewards set stock = stock - 1 where id = $1`, [req.reward_id]);
      }
    }
    await db.query(`update redemption_requests set status = $2, handled_by = $3 where id = $1`, [requestId, next, user.id]);
    await db.query(`insert into audit_log (actor_id, action, entity, entity_id, detail) values ($1,'pedido_status','redemption_request',$2,$3)`,
      [user.id, requestId, JSON.stringify({ from: req.status, to: next })]);
    await db.query("commit");
    return { ok: true };
  } catch (e) {
    await db.query("rollback").catch(() => {});
    console.error("setRequestStatus", e);
    return { ok: false, error: "Não foi possível atualizar o pedido." };
  } finally {
    db.release();
  }
}
