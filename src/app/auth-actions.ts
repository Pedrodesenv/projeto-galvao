"use server";

import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { onlyDigits as digits } from "@/lib/cadastro-rules";

export type AuthState = { ok: boolean; error?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const GENERIC = "Dados de acesso incorretos. Confira o CPF, o CRECI ou o e-mail e a senha.";

// Limite simples por IP (em memória, por instância): freia tentativa em massa em rota pública.
const hits = new Map<string, number[]>();
async function tooMany(bucket: string, max: number, windowMs: number) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

/** CPF, CRECI ou e-mail → e-mail da conta (null se não houver uma única conta ativa). */
async function resolveEmail(id: string): Promise<string | null> {
  const lower = id.trim().toLowerCase();
  if (EMAIL.test(lower)) return lower;
  const d = digits(id);
  const { rows } = await pool.query(
    `select b.email from brokers b join profiles p on p.id = b.profile_id
      where b.active and p.active
        and (($1 <> '' and b.cpf = $1) or upper(replace(replace(b.creci,'.',''),' ','')) = upper(replace(replace($2,'.',''),' ','')))
      limit 2`,
    [d.length === 11 ? d : "", id.trim()],
  );
  return rows.length === 1 ? rows[0].email : null;
}

/** Entrada por CPF, CRECI ou e-mail + senha. A resposta de erro é sempre a mesma, exista ou não a conta. */
export async function loginAction(_: AuthState, f: FormData): Promise<AuthState> {
  const id = str(f, "id");
  const password = String(f.get("password") ?? "");
  if (!id || !password) return { ok: false, error: "Informe seu acesso e a senha." };
  if (await tooMany("login", 10, 10 * 60_000)) return { ok: false, error: "Muitas tentativas. Aguarde alguns minutos." };

  const email = await resolveEmail(id);
  if (!email) return { ok: false, error: GENERIC };

  try {
    await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return { ok: false, error: GENERIC };
    console.error("loginAction", e);
    return { ok: false, error: "Não foi possível entrar agora. Tente de novo." };
  }
  return { ok: true };
}

/** "Esqueci minha senha": envia o link para o e-mail cadastrado. A resposta é sempre a mesma, exista ou não a conta. */
export async function forgotAction(_: AuthState, f: FormData): Promise<AuthState> {
  const id = str(f, "id");
  if (!id) return { ok: false, error: "Informe seu CPF, CRECI ou e-mail." };
  if (await tooMany("forgot", 5, 15 * 60_000)) return { ok: false, error: "Muitas tentativas. Aguarde alguns minutos." };
  const email = await resolveEmail(id);
  if (email) {
    try {
      await auth.api.requestPasswordReset({ body: { email, redirectTo: "/redefinir-senha" }, headers: await headers() });
    } catch (e) {
      console.error("forgotAction", e);
    }
  }
  return { ok: true };
}

/** Grava a nova senha a partir do link do e-mail. */
export async function resetAction(_: AuthState, f: FormData): Promise<AuthState> {
  const token = str(f, "token");
  const password = String(f.get("password") ?? "");
  const confirm = String(f.get("confirm") ?? "");
  if (!token) return { ok: false, error: "Link inválido. Peça um novo em “Esqueci minha senha”." };
  if (password.length < 8 || password.length > 128) return { ok: false, error: "A senha precisa ter pelo menos 8 caracteres." };
  if (password !== confirm) return { ok: false, error: "A confirmação não é igual à senha." };
  try {
    await auth.api.resetPassword({ body: { newPassword: password, token }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return { ok: false, error: "Este link expirou ou já foi usado. Peça um novo em “Esqueci minha senha”." };
    console.error("resetAction", e);
    return { ok: false, error: "Não foi possível salvar a senha agora. Tente de novo." };
  }
  return { ok: true };
}
