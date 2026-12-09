"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export type TrocaState = { error?: string; ok?: boolean };

/** Troca a senha provisória pela definitiva e libera o acesso ao sistema. */
export async function trocarSenhaObrigatoria(_: TrocaState, form: FormData): Promise<TrocaState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sua sessão expirou. Entre de novo." };

  const atual = String(form.get("current") ?? "");
  const nova = String(form.get("password") ?? "");
  const confirma = String(form.get("confirm") ?? "");

  if (nova.length < 8) return { error: "A nova senha precisa ter pelo menos 8 caracteres." };
  if (nova !== confirma) return { error: "A confirmação não é igual à nova senha." };
  if (nova === atual) return { error: "A nova senha precisa ser diferente da senha provisória." };

  try {
    await auth.api.changePassword({
      body: { currentPassword: atual, newPassword: nova, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch {
    return { error: "A senha provisória está incorreta." };
  }

  await pool.query("update profiles set must_change_password = false where id = $1", [user.id]);
  return { ok: true };
}