"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import type { Tier } from "@/lib/tier-shared";

/** Promove a Parceiro Haus ou volta para Parceiro GA. Só administrador. */
export async function alterarCategoria(brokerId: string, tier: Tier): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  if (tier !== "ga" && tier !== "haus") return { ok: false, error: "Categoria inválida." };
  try {
    const { rowCount } = await pool.query(
      `update brokers set tier = $2, tier_changed_at = now(), tier_changed_by = $3 where id::text = $1`,
      [brokerId, tier, admin.id],
    );
    if (!rowCount) return { ok: false, error: "Corretor não encontrado." };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro desconhecido." };
  }
  revalidatePath("/admin/parceiros");
  revalidatePath("/admin/corretores");
  return { ok: true };
}