"use server";

import { pool } from "@/lib/db";
import { RULES_VERSION } from "@/lib/conexao";
import { isValidCpf, isValidCreci, onlyDigits } from "@/lib/cadastro-rules";

export type CadastroState = { error?: string; ok?: boolean };

/**
 * Cadastro do próprio corretor: fica "pendente". A equipe confere o CRECI em /admin/corretores e, ao aprovar,
 * o sistema cria o login com senha provisória (como no protótipo).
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

  if (name.length < 5 || !name.includes(" ")) return { error: "Informe o nome completo." };
  if (!isValidCpf(cpf)) return { error: "CPF inválido. Confira os números." };
  if (!isValidCreci(creci)) return { error: "Nº do CRECI inválido. Use só os números, com o sufixo F ou J se houver." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: "E-mail inválido." };
  if (phone.length < 10 || phone.length > 11) return { error: "WhatsApp inválido. Informe com DDD." };
  if (name.length > 160 || (agency && agency.length > 160)) return { error: "Texto muito longo." };
  if (form.get("rules") !== "on") return { error: "Para se cadastrar, é preciso aceitar o regulamento." };
  if (form.get("lgpd") !== "on") return { error: "Para se cadastrar, é preciso autorizar o uso dos dados (LGPD)." };

  try {
    const dup = await pool.query(
      `select 1 from "user" where email = $1
       union all select 1 from brokers where cpf = $2
       union all select 1 from broker_signups where cpf = $2 and status = 'pendente' limit 1`,
      [email, cpf],
    );
    // Mesma resposta de sucesso: quem já tem cadastro não é exposto a quem digita dados de terceiros.
    if (dup.rows.length > 0) return { ok: true };
    await pool.query(
      `insert into broker_signups (full_name, cpf, creci, email, phone, agency, accepted_rules_version, status)
       values ($1, $2, $3, $4, $5, $6, $7, 'pendente')`,
      [name, cpf, creci, email, phone, agency, RULES_VERSION.version],
    );
  } catch (e) {
    console.error("enviarCadastro", e);
    return { error: "Não foi possível enviar o cadastro agora. Tente de novo em alguns minutos." };
  }
  return { ok: true };
}
