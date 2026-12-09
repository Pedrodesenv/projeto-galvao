import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { pool } from "./db";

export type Role = "admin" | "comercial" | "corretor";
export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  brokerId: string | null;
  /** Ainda está com a senha provisória enviada pela Galvão: precisa trocar antes de usar o sistema. */
  mustChangePassword: boolean;
};

/** Lê a sessão no banco e junta o perfil. Retorna null se não houver login válido ou perfil ativo. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { rows } = await pool.query(
    `select p.role, p.full_name, p.must_change_password, b.id as broker_id
       from profiles p left join brokers b on b.profile_id = p.id
      where p.id = $1 and p.active`,
    [session.user.id],
  );
  if (rows.length === 0) return null;
  return {
    id: session.user.id,
    name: rows[0].full_name,
    email: session.user.email,
    role: rows[0].role,
    brokerId: rows[0].broker_id,
    mustChangePassword: rows[0].must_change_password === true,
  };
});

/** Qualquer usuário logado. Quem está com senha provisória é levado para a troca obrigatória. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.mustChangePassword) redirect("/trocar-senha");
  return user;
}

/** Equipe (admin ou comercial). */
export async function requireStaff(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role === "corretor") redirect("/portal");
  return user;
}

/** Somente administrador (ações sensíveis: ajuste de pontos, redefinir senha). */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireStaff();
  if (user.role !== "admin") redirect("/admin");
  return user;
}

/** Corretor com cadastro vinculado. */
export async function requireBroker(): Promise<SessionUser & { brokerId: string }> {
  const user = await requireUser();
  if (user.role !== "corretor" || !user.brokerId) redirect("/admin");
  return user as SessionUser & { brokerId: string };
}