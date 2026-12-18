import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { pool } from "./db";
import { STAFF_ROLES, canAccess, type StaffRole } from "./access";

/** Cookie do seletor "Ver como" do administrador. */
export const VIEW_COOKIE = "ga-admin-view";

export type Role = "admin" | "comercial" | "marketing" | "corretor";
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

/** Equipe (administrador, comercial ou marketing). */
export async function requireStaff(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role === "corretor") redirect("/portal");
  return user;
}

/** Equipe com acesso à seção do painel (veja access.ts). Quem não tem volta para a visão geral. */
export async function requireSection(path: string): Promise<SessionUser> {
  const user = await requireStaffView();
  if (!canAccess(user.role, path)) redirect("/admin");
  return user;
}

/**
 * Equipe, com o perfil "visto" no painel. Só o administrador pode escolher ver como Comercial ou Marketing
 * (cookie do seletor no cabeçalho); para os demais, o cookie é ignorado. Serve só para mostrar menos:
 * as ações do servidor continuam checando o perfil real (requireAdmin, requireCommercial).
 */
export async function requireStaffView(): Promise<SessionUser & { realRole: Role }> {
  const user = await requireStaff();
  let role: Role = user.role;
  if (user.role === "admin") {
    const v = (await cookies()).get(VIEW_COOKIE)?.value as StaffRole | undefined;
    if (v && STAFF_ROLES.includes(v)) role = v;
  }
  return { ...user, role, realRole: user.role };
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
/** Administrador ou comercial: quem aprova cadastros e lança vendas. */
export async function requireCommercial(): Promise<SessionUser> {
  const user = await requireStaff();
  if (user.role === "marketing") redirect("/admin");
  return user;
}
