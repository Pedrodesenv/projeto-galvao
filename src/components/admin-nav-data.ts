export const adminGroups = [
  { title: "Visão geral", items: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/comunicados", label: "Comunicados" },
    { href: "/admin/notificacoes", label: "Notificações" },
  ]},
  { title: "Parceiros", items: [
    { href: "/admin/parceiros", label: "Parceiros GA e Haus" },
    { href: "/admin/corretores", label: "Corretores (banco)" },
  ]},
  { title: "Recompensas", items: [
    { href: "/admin/wishlist", label: "Wishlist GA" },
    { href: "/admin/vendas", label: "Vendas e pontos" },
    { href: "/admin/resgates", label: "Resgates" },
  ]},
  { title: "Comunidade", items: [
    { href: "/admin/agenda", label: "Agenda & treinamentos" },
    { href: "/admin/empreendimentos", label: "Empreendimentos" },
    { href: "/admin/regulamento", label: "Regulamento" },
  ]},
  { title: "Gestão", items: [
    { href: "/admin/relatorios", label: "Relatórios" },
    { href: "/admin/sienge", label: "Sienge" },
  ]},
  // Sistema anterior (ocultos do menu, o código continua em src/app/admin):
  //   /admin/niveis, /admin/campanhas, /admin/catalogo, /admin/pedidos
];