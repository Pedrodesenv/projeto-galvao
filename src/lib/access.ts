// Perfis da equipe e o que cada um enxerga no painel. Sem "server-only": o menu (cliente) também usa.
export type StaffRole = "admin" | "comercial" | "marketing";

export const ROLE_LABEL: Record<StaffRole, string> = { admin: "Administrador", comercial: "Comercial", marketing: "Marketing" };
export const STAFF_ROLES: StaffRole[] = ["admin", "comercial", "marketing"];

const ALL: StaffRole[] = ["admin", "comercial", "marketing"];
const ADM: StaffRole[] = ["admin"];

/** Seção do painel → quem acessa. A regra mais específica (prefixo mais longo) vence. */
export const SECTION_ACCESS: { href: string; label: string; roles: StaffRole[] }[] = [
  { href: "/admin", label: "Visão geral", roles: ALL },
  { href: "/admin/corretores", label: "Corretores", roles: ["admin", "comercial"] },
  { href: "/admin/vendas", label: "Vendas e pontos", roles: ["admin", "comercial"] },
  { href: "/admin/resgates", label: "Resgates", roles: ["admin", "comercial"] },
  { href: "/admin/agenda", label: "Eventos e inscrições", roles: ALL },
  { href: "/admin/comunicados", label: "Comunicados", roles: ["admin", "marketing"] },
  { href: "/admin/wishlist", label: "Wishlist GA", roles: ["admin", "marketing"] },
  { href: "/admin/empreendimentos", label: "Empreendimentos", roles: ALL },
  { href: "/admin/usuarios", label: "Usuários e permissões", roles: ADM },
  { href: "/admin/notificacoes", label: "Notificações", roles: ["admin", "marketing"] },
  { href: "/admin/regulamento", label: "Regulamento", roles: ADM },
  { href: "/admin/relatorios", label: "Relatórios", roles: ["admin", "comercial"] },
  { href: "/admin/sienge", label: "Sienge", roles: ADM },
  { href: "/admin/conta", label: "Minha conta", roles: ALL },
];

export function canAccess(role: string, path: string): boolean {
  let best: (typeof SECTION_ACCESS)[number] | null = null;
  for (const s of SECTION_ACCESS) {
    const hit = s.href === "/admin" ? path === "/admin" : path === s.href || path.startsWith(`${s.href}/`);
    if (hit && (!best || s.href.length > best.href.length)) best = s;
  }
  // Páginas fora da lista (sistema anterior de níveis e prêmios) ficam só com o administrador.
  const roles = best ? best.roles : ADM;
  return roles.includes(role as StaffRole);
}

/** Menu do painel, na ordem do protótipo. As demais páginas continuam acessíveis pelo endereço. */
export const MENU = ["/admin", "/admin/corretores", "/admin/vendas", "/admin/resgates", "/admin/agenda", "/admin/comunicados", "/admin/wishlist", "/admin/empreendimentos", "/admin/usuarios"]
  .map((h) => SECTION_ACCESS.find((s) => s.href === h)!);

/** Matriz mostrada na tela de usuários (texto do protótipo). */
export const MATRIX: [string, boolean, boolean, boolean][] = [
  ["Corretores: aprovar cadastros e alterar categorias", true, true, false],
  ["Vendas e pontos: lançar, liberar, estornar e ajustar", true, true, false],
  ["Resgates: aprovar, comprar e entregar", true, true, false],
  ["Eventos: criar e editar", true, false, true],
  ["Eventos: confirmar inscrições", true, true, true],
  ["Comunicados e carrossel do início", true, false, true],
  ["Wishlist GA: produtos e pontuação", true, false, true],
  ["Empreendimentos: tabelas, books e materiais", true, true, true],
  ["Usuários e permissões", true, false, false],
];
