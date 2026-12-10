"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { hashPassword } from "better-auth/crypto";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { RULES_VERSION } from "@/lib/conexao";
import { isValidCpf, isValidCreci, onlyDigits } from "@/lib/cadastro-rules";

export type CadastroState = { error?: string; ok?: boolean };

/**
 * Cadastro do próprio corretor: cria o login na hora, como Parceiro GA, e já entra no portal.
 * A equipe confere o CRECI depois em /admin/cadastros e pode desativar o acesso.
 */
export async function enviarCadastro(_: CadastroState, form: FormData): Promise<CadastroState> {
  // Campo escondido: só robôs preenchem.
  if (String(form.get("site") ?? "")) return { error: "Não foi possível enviar." };

  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  const cpf = onlyDigits(String(form.get("cpf") ?? ""));
  const creci = String(form.get("creci") ?? "").trim().toUpperCase();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const phone = onlyDigits(String(form.get("phone") ?? ""));
  const agency = String(form.get("agency") ?? "").trim() || null;
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (name.length < 5 || !name.includes(" ")) return { error: "Informe o nome completo." };
  if (!isValidCpf(cpf)) return { error: "CPF inválido. Confira os números." };
  if (!isValidCreci(creci)) return { error: "Nº do CRECI inválido. Use só os números, com o sufixo F ou J se houver." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: "E-mail inválido." };
  if (phone.length < 10 || phone.length > 11) return { error: "WhatsApp inválido. Informe com DDD." };
  if (name.length > 160 || (agency && agency.length > 160)) return { error: "Texto muito longo." };
  if (password.length < 8 || password.length > 128) return { error: "A senha precisa ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "A confirmação não é igual à senha." };
  if (form.get("rules") !== "on") return { error: "Para se cadastrar, é preciso aceitar o regulamento." };
  if (form.get("lgpd") !== "on") return { error: "Para se cadastrar, é preciso autorizar o uso dos dados (LGPD)." };

  const db = await pool.connect();
  try {
    await db.query("begin");
    const dup = await db.query(
      `select 1 from "user" where email = $1 union all select 1 from brokers where cpf = $2 limit 1`,
      [email, cpf],
    );
    if (dup.rows.length > 0) {
      await db.query("rollback");
      return { error: "Já existe um cadastro com este CPF ou e-mail. Entre pelo login ou use “Esqueci minha senha”." };
    }

    const userId = randomUUID();
    await db.query(`insert into "user"(id, name, email, "emailVerified") values ($1, $2, $3, false)`, [userId, name, email]);
    await db.query(
      `insert into "account"(id, "accountId", "providerId", "userId", password) values ($1, $2, 'credential', $2, $3)`,
      [randomUUID(), userId, await hashPassword(password)],
    );
    await db.query(`insert into profiles(id, role, full_name, must_change_password) values ($1, 'corretor', $2, false)`, [userId, name]);
    await db.query(
      `insert into brokers(profile_id, full_name, email, creci, phone, cpf, agency) values ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, name, email, creci, phone, cpf, agency],
    );
    await db.query(
      `insert into broker_signups (full_name, cpf, creci, email, phone, agency, accepted_rules_version, status, profile_id)
       values ($1, $2, $3, $4, $5, $6, $7, 'aprovado', $8)`,
      [name, cpf, creci, email, phone, agency, RULES_VERSION.version, userId],
    );
    await db.query("commit");
  } catch {
    await db.query("rollback").catch(() => {});
    return { error: "Não foi possível concluir o cadastro agora. Tente de novo em alguns minutos." };
  } finally {
    db.release();
  }

  // Já entra logado.
  try {
    await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch {
    // Conta criada; se o login automático falhar, ele entra pela tela de login.
  }
  return { ok: true };
}