import "server-only";
import { cache } from "react";
import { pool } from "@/lib/db";
import { getNotices, type Notice } from "@/lib/conexao";
import { getSessionUser } from "@/lib/session";
import type { Tier } from "@/lib/tier-shared";

/**
 * Categoria do corretor logado, lida do cadastro (brokers.tier).
 * Todo corretor começa como Parceiro GA; o admin promove a Haus em /admin/parceiros.
 */
export const getTier = cache(async (): Promise<Tier> => {
  const user = await getSessionUser();
  if (!user?.brokerId) return "ga";
  const { rows } = await pool.query(`select tier from brokers where id = $1`, [user.brokerId]);
  return rows[0]?.tier === "haus" ? "haus" : "ga";
});

/** Comunicados que a categoria pode ver (os exclusivos Haus ficam de fora para o GA). */
export async function visibleNotices(tier: Tier): Promise<Notice[]> {
  const all = await getNotices();
  return tier === "haus" ? all : all.filter((n) => !n.hausOnly);
}

export async function unreadCount(tier: Tier): Promise<number> {
  return (await visibleNotices(tier)).filter((n) => !n.read).length;
}