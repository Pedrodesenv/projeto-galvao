"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

/** Desativa (CRECI inativo ou cadastro indevido) ou reativa o acesso de um corretor que se cadastrou sozinho. Só administrador. */
export async function alterarAcesso(signupId: string, ativo: boolean): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  const db = await pool.connect();
  try {
    await db.query("begin");
    const { rows } = await db.query(`select profile_id from broker_signups where id = $1 for update`, [signupId]);
    if (!rows[0]?.profile_id) {
      await db.query("rollback");
      return { ok: false, error: "Cadastro não encontrado." };
    }
    await db.query(`update profiles set active = $2 where id = $1`, [rows[0].profile_id, ativo]);
    await db.query(
      `update broker_signups set status = $2, reviewed_by = $3, reviewed_at = now() where id = $1`,
      [signupId, ativo ? "aprovado" : "recusado", admin.id],
    );
    if (!ativo) await db.query(`delete from "session" where "userId" = $1`, [rows[0].profile_id]); // derruba quem estiver logado
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    return { ok: false, error: e instanceof Error ? e.message : "Erro desconhecido." };
  } finally {
    db.release();
  }
  revalidatePath("/admin/cadastros");
  return { ok: true };
}