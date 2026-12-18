export const adminGroups = [
  { title: "Visão geral", items: [
    { href: "/admin", label: "Visão geral" },
  ]},
  { title: "Parceiros", items: [
    { href: "/admin/corretores", label: "Corretores" },
    { href: "/admin/vendas", label: "Vendas e pontos" },
    { href: "/admin/resgates", label: "Resgates" },
  ]},
  { title: "Comunidade", items: [
    { href: "/admin/agenda", label: "Eventos" },
    { href: "/admin/comunicados", label: "Comunicados" },
    { href: "/admin/wishlist", label: "Wishlist GA" },
    { href: "/admin/empreendimentos", label: "Empreendimentos" },
  ]},
  { title: "Gestão", items: [
    { href: "/admin/usuarios", label: "Usuários e permissões" },
    { href: "/admin/notificacoes", label: "Notificações" },
    { href: "/admin/regulamento", label: "Regulamento" },
    { href: "/admin/relatorios", label: "Relatórios" },
    { href: "/admin/sienge", label: "Sienge" },
  ]},
  // Fora do menu (o código continua em src/app/admin): /admin/parceiros (demonstração antiga, substituída por Corretores)
  // e o sistema anterior de níveis e prêmios: /admin/niveis, /admin/campanhas, /admin/catalogo, /admin/pedidos.
];

/** Item do menu que mostra o selo de pendências. */
export const PENDING_HREF = "/admin/corretores";
