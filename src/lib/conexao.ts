/**
 * Conteúdo das seções novas do Conexão GA.
 *
 * Por enquanto os dados vivem aqui em memória, para as telas subirem sem
 * depender de migração de banco. Quando as tabelas existirem, troque o corpo
 * das funções `get*` por consultas no Postgres — a assinatura já é `async`,
 * então nenhuma página precisa mudar.
 */

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */

export const NOTICE_KINDS = ["aviso", "novidade", "evento", "programa"] as const;
export type NoticeKind = (typeof NOTICE_KINDS)[number];

export const NOTICE_LABEL: Record<NoticeKind, string> = {
  aviso: "Avisos",
  novidade: "Novidades",
  evento: "Eventos",
  programa: "Programa",
};

export type Notice = {
  id: string;
  kind: NoticeKind;
  /** ISO (yyyy-mm-dd) — formate na tela com `formatDate`. */
  date: string;
  title: string;
  body: string;
  /** Rótulo e destino do botão de ação. */
  ctaLabel?: string;
  ctaHref?: string;
  read: boolean;
  /** Só aparece para Parceiro Haus. */
  hausOnly?: boolean;
};

export const EVENT_KINDS = ["educacao", "networking", "lifestyle"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

export const EVENT_LABEL: Record<EventKind, string> = {
  educacao: "Educação",
  networking: "Networking",
  lifestyle: "Lifestyle",
};

export type PortalEvent = {
  id: string;
  kind: EventKind;
  date: string;
  title: string;
  description: string;
  time: string;
  place: string;
  seatsTotal: number;
  seatsLeft: number;
  /** Encontro fechado, só para convidados. */
  inviteOnly?: boolean;
    /** O corretor logado já confirmou presença. */
  enrolled?: boolean;
  /** Só Parceiro Haus pode se inscrever. */
  hausOnly?: boolean;
};
export type Development = {
  id: string;
  name: string;
  address: string;
  district: string;
  status: "lancamento" | "em_obras" | "entregue";
  /** Versão vigente da tabela de vendas, ex.: "abril/2027". */
  priceSheet: string;
  files: { label: string; href: string }[];
};

export type RuleCard = {
  id: string;
  ref: string;
  title: string;
  body: string;
};

/* ------------------------------------------------------------------ */
/* Conteúdo                                                            */
/* ------------------------------------------------------------------ */

const NOTICES: Notice[] = [
  {
    id: "n-006",
    kind: "novidade",
    date: "2027-04-14",
    title: "Tabelas de abril disponíveis",
    body: "As tabelas de vendas de Haus Artefacto, One Haus e The Haus Formosa foram atualizadas. Use sempre a versão vigente nas negociações.",
    ctaLabel: "Ver empreendimentos",
    ctaHref: "/portal/empreendimentos",
    read: false,
  },
  {
    id: "n-005",
    kind: "evento",
    date: "2027-04-10",
    title: "Inscrições abertas: treinamento de produto Haus Artefacto",
    body: "Dia 06/05, às 19h, com a equipe de arquitetura do projeto. As vagas são limitadas.",
    ctaLabel: "Ir para a agenda",
    ctaHref: "/portal/agenda",
    read: false,
  },
  {
    id: "n-007",
    kind: "evento",
    date: "2027-04-12",
    title: "Exclusivo Parceiros Haus: visita técnica às obras",
    body: "Dia 03/06, às 8h30, no One Haus. Vagas limitadas e exclusivas para Parceiros Haus.",
    ctaLabel: "Ir para a agenda",
    ctaHref: "/portal/agenda",
    read: false,
    hausOnly: true,
  },
  {
    id: "n-004",
    kind: "aviso",
    date: "2027-04-05",
    title: "Pontos de março creditados",
    body: "Os pontos das vendas com comissão liberada em março já estão no seu saldo. Confira os detalhes no extrato.",
    ctaLabel: "Ver extrato",
    ctaHref: "/portal/extrato",
    read: false,
  },
  {
    id: "n-003",
    kind: "aviso",
    date: "2027-03-28",
    title: "Recebeu seu prêmio? Publique e marque a GA",
    body: "A publicação marcando @galvaoamorim em até 5 dias após o recebimento libera seus próximos resgates (item 7.14 do regulamento).",
    ctaLabel: "Meus resgates",
    ctaHref: "/portal/resgates",
    read: true,
  },
  {
    id: "n-002",
    kind: "novidade",
    date: "2027-03-01",
    title: "Passagens e hospedagens com valor-limite",
    body: "Nessas premiações você escolhe datas e tarifas dentro do limite indicado no catálogo. Solicite com pelo menos 180 dias de antecedência.",
    ctaLabel: "Ver catálogo",
    ctaHref: "/portal/catalogo",
    read: true,
  },
  {
    id: "n-001",
    kind: "programa",
    date: "2026-12-16",
    title: "Bem-vindo ao Conexão GA",
    body: "O ciclo 2026/2027 começou. A cada R$ 500 em vendas efetivadas, você acumula 1 ponto para trocar na Wishlist GA.",
    ctaLabel: "Ler o regulamento",
    ctaHref: "/portal/regulamento",
    read: true,
  },
];

const EVENTS: PortalEvent[] = [
  {
    id: "e-001",
    kind: "lifestyle",
    date: "2027-04-24",
    title: "Beach tennis & brunch Conexão GA",
    description: "Manhã de esporte e conversa com corretores parceiros e equipe comercial.",
    time: "8h às 12h",
    place: "Local a confirmar",
    seatsTotal: 40,
    seatsLeft: 12,
  },
  {
    id: "e-002",
    kind: "educacao",
    date: "2027-05-06",
    title: "Treinamento de produto: Haus Artefacto",
    description: "Conceito, plantas, diferenciais e argumentos de venda, com a arquitetura do projeto.",
    time: "19h",
    place: "Jardim Oceania",
    seatsTotal: 30,
    seatsLeft: 18,
    enrolled: true,
  },
  {
    id: "e-003",
    kind: "educacao",
    date: "2027-05-20",
    title: "Oficina: negociação no alto padrão",
    description: "Como conduzir objeções, prazos e condições em vendas de ticket alto.",
    time: "9h às 12h",
    place: "Sede Galvão Amorim",
    seatsTotal: 40,
    seatsLeft: 25,
  },
  {
    id: "e-004",
    kind: "networking",
    date: "2027-06-03",
    title: "Visita técnica às obras e café com a engenharia",
    description: "Conheça o canteiro e tire dúvidas técnicas direto com o time de obras.",
    time: "8h30",
    place: "One Haus · Altiplano",
    seatsTotal: 20,
    seatsLeft: 6,
    hausOnly: true,
  },
  {
    id: "e-005",
    kind: "lifestyle",
    date: "2027-06-17",
    title: "Jantar harmonizado com a diretoria",
    description: "Um encontro intimista entre corretores parceiros e a diretoria da Galvão Amorim.",
    time: "20h",
    place: "Local a confirmar",
    seatsTotal: 24,
    seatsLeft: 0,
    hausOnly: true,
  },
  {
    id: "e-006",
    kind: "networking",
    date: "2027-07-01",
    title: "Conselho de Projetos GA",
    description: "Corretores convidados contribuem com a visão de mercado no desenvolvimento dos próximos produtos.",
    time: "15h",
    place: "Sede Galvão Amorim",
    seatsTotal: 10,
    seatsLeft: 4,
    inviteOnly: true,
  },
];

const DEVELOPMENTS: Development[] = [
  {
    id: "d-001",
    name: "Haus Artefacto",
    address: "Av. Gov. Argemiro de Figueiredo, 750",
    district: "Jardim Oceania, João Pessoa",
    status: "lancamento",
    priceSheet: "abril/2027",
    files: [
      { label: "Book digital", href: "#" },
      { label: "Tabela de vendas", href: "#" },
      { label: "Plantas", href: "#" },
      { label: "Material de divulgação", href: "#" },
    ],
  },
  {
    id: "d-002",
    name: "One Haus",
    address: "R. Clementina Lindoso",
    district: "Altiplano Cabo Branco, João Pessoa",
    status: "em_obras",
    priceSheet: "abril/2027",
    files: [
      { label: "Book digital", href: "#" },
      { label: "Tabela de vendas", href: "#" },
      { label: "Plantas", href: "#" },
      { label: "Material de divulgação", href: "#" },
    ],
  },
  {
    id: "d-003",
    name: "The Haus Formosa",
    address: "Av. José Américo de Almeida Filho",
    district: "Praia Formosa, Cabedelo",
    status: "em_obras",
    priceSheet: "abril/2027",
    files: [
      { label: "Book digital", href: "#" },
      { label: "Tabela de vendas", href: "#" },
      { label: "Plantas", href: "#" },
      { label: "Material de divulgação", href: "#" },
    ],
  },
];

const RULES: RuleCard[] = [
  {
    id: "r-1",
    ref: "Itens 1 e 2",
    title: "Quem participa",
    body: "Corretores com CRECI ativo que intermediaram ao menos uma venda Galvão Amorim a partir de janeiro/2026. A participação é individual, pelo próprio CPF/CRECI, inclusive para quem é vinculado a imobiliária.",
  },
  {
    id: "r-2",
    ref: "Item 5.1",
    title: "Como pontuar",
    body: "A cada R$ 500 em vendas efetivadas, 1 ponto. Uma venda de R$ 2.000.000 gera 4.000 pontos. Pontuam os contratos assinados durante o ciclo.",
  },
  {
    id: "r-3",
    ref: "Itens 5.3 e 5.4",
    title: "Quando os pontos entram",
    body: "A venda é efetivada com documentação aprovada, contrato assinado e sinal confirmado. Os pontos são creditados junto com a liberação dos honorários de corretagem.",
  },
  {
    id: "r-4",
    ref: "Itens 5.5 a 5.8",
    title: "Parcerias e distratos",
    body: "Vendas em parceria dividem os pontos em partes iguais. Distratos antes do recebimento de 10% do valor, ou no prazo de arrependimento, não geram pontos.",
  },
  {
    id: "r-5",
    ref: "Item 7",
    title: "Resgate e entrega",
    body: "Resgate de qualquer item até o seu saldo, com entrega em até 60 dias. Sem complemento ou troco em dinheiro. Após receber, publique o prêmio marcando @galvaoamorim em até 5 dias.",
  },
  {
    id: "r-6",
    ref: "Item 8",
    title: "Validade",
    body: "Ciclo de 16/12/2026 a 31/12/2027. O saldo pode ser resgatado por mais 3 meses após o fim do ciclo; depois disso, expira.",
  },
];

export const RULES_VERSION = { acceptedAt: "2026-12-16", version: "v.02" };

/* ------------------------------------------------------------------ */
/* Acesso                                                              */
/* ------------------------------------------------------------------ */

export async function getNotices(): Promise<Notice[]> {
  return NOTICES;
}

export async function getUnreadNoticeCount(): Promise<number> {
  return NOTICES.filter((n) => !n.read).length;
}

export async function getEvents(): Promise<PortalEvent[]> {
  return EVENTS;
}

export async function getDevelopments(): Promise<Development[]> {
  return DEVELOPMENTS;
}

export async function getRules(): Promise<RuleCard[]> {
  return RULES;
}

/* ------------------------------------------------------------------ */
/* Formatação                                                          */
/* ------------------------------------------------------------------ */

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

/** "2027-04-14" → "14/04/2027" */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** "2027-04-24" → { day: "24", month: "Abr", weekday: "sábado" } */
export function dateParts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return {
    day: String(d).padStart(2, "0"),
    month: MONTHS[m - 1],
    weekday: dt.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" }),
  };
}

/* ================================================================== */
/* Pontos, catálogo, resgates e ranking (dados de demonstração)        */
/* Trocar por consultas ao banco quando as tabelas existirem.          */
/* ================================================================== */

export const ME = { name: "Bruno Lino", initials: "BL", rank: 7, rankUpdated: "2027-04-15", balance: 5775 };

export type CatCategory = "relogios" | "bolsas" | "acessorios" | "tecnologia" | "viagem" | "casa" | "beleza" | "escrita";
export const CAT_LABEL: Record<CatCategory, string> = {
  relogios: "Relógios", bolsas: "Bolsas", acessorios: "Acessórios & calçados", tecnologia: "Tecnologia",
  viagem: "Viagem", casa: "Casa & mesa", beleza: "Beleza", escrita: "Escrita",
};
export type CatalogItem = { id: string; brand: string; name: string; points: number; category: CatCategory; limited?: boolean };

const c = (id: string, brand: string, name: string, points: number, category: CatCategory, limited = false): CatalogItem =>
  ({ id, brand, name, points, category, limited });

const CATALOG: CatalogItem[] = [
  c("tb-parfum", "Tania Bulhões", "Eau de Parfum Chá Branco 80 ml", 550, "beleza"),
  c("tb-pratos", "Tania Bulhões", "Set de pratos de sobremesa Borboleta", 680, "casa"),
  c("tb-kit", "Tania Bulhões", "Kit hidratante e sabonete Chá Branco", 730, "beleza"),
  c("tb-difusor", "Tania Bulhões", "Difusor de ambiente Chá Branco 290 ml", 1150, "casa"),
  c("mb-esfero", "Montblanc", "Caneta esferográfica Meisterstück Classique", 3825, "escrita"),
  c("rw-lite", "Rimowa", "Mala de bordo Essential Lite Cabin U", 4850, "viagem"),
  c("hm-oran", "Hermès", "Sandália feminina Oran em couro Box", 6200, "acessorios"),
  c("rw-essential", "Rimowa", "Mala de bordo Essential Cabin", 6300, "viagem"),
  c("tb-oasis", "Tania Bulhões", "Aparelho de jantar Oásis", 6360, "casa"),
  c("hm-kelly18", "Hermès", "Cinto feminino Kelly 18", 6800, "acessorios"),
  c("hm-rev24", "Hermès", "Cinto feminino reversível 24 mm", 7075, "acessorios"),
  c("mb-tinteiro", "Montblanc", "Caneta tinteiro Meisterstück LeGrand", 7400, "escrita"),
  c("hm-rev32", "Hermès", "Cinto masculino reversível 32 mm", 7700, "acessorios"),
  c("hm-rev38", "Hermès", "Cinto masculino reversível 38 mm", 8900, "acessorios"),
  c("hotel-fds", "Hotel parceiro", "Fim de semana para dois", 9800, "viagem", true),
  c("rw-original", "Rimowa", "Mala de bordo Original Cabin", 9850, "viagem"),
  c("rimowa-classic", "Rimowa", "Mala de bordo Classic Cabin", 10500, "viagem"),
  c("macbook-air", "Apple", 'MacBook Air 13"', 12499, "tecnologia"),
  c("sl-loulou-mini", "Saint Laurent", "Bolsa Loulou Mini", 14000, "bolsas"),
  c("ip18-promax", "Apple", "iPhone 18 Pro Max 512 GB", 14499, "tecnologia"),
  c("hm-oran-esp", "Hermès", "Sandália feminina Oran em couro especial", 15000, "acessorios"),
  c("sl-kate", "Saint Laurent", "Bolsa Kate pequena", 15990, "bolsas"),
  c("sl-loulou", "Saint Laurent", "Bolsa Loulou pequena", 16900, "bolsas"),
  c("ip-duo", "Apple", "iPhone Duo 512 GB", 23499, "tecnologia"),
  c("mbp14", "Apple", 'MacBook Pro 14"', 23699, "tecnologia"),
  c("aerea-exec", "Companhia aérea parceira", "Passagem executiva internacional", 40000, "viagem", true),
  c("rx-28", "Rolex", "Oyster Perpetual 28 mm", 52100, "relogios"),
  c("rx-31", "Rolex", "Oyster Perpetual 31 mm", 53100, "relogios"),
  c("rx-36", "Rolex", "Oyster Perpetual 36 mm", 56800, "relogios"),
  c("rx-41", "Rolex", "Oyster Perpetual 41 mm", 59600, "relogios"),
];

export type StatementStatus = "pendente" | "creditado" | "debitado";
export type StatementRow = { id: string; date: string; title: string; detail: string; status: StatementStatus; points: number };
const STATEMENT: StatementRow[] = [
  { id: "m1", date: "2027-03-30", title: "Venda · The Haus Formosa", detail: "Unidade 801 · contrato assinado, aguardando liberação da comissão", status: "pendente", points: 5600 },
  { id: "m2", date: "2027-03-12", title: "Resgate · Montblanc", detail: "Caneta esferográfica Meisterstück Classique · pedido GA-0042", status: "debitado", points: -3825 },
  { id: "m3", date: "2027-03-05", title: "Venda · Haus Artefacto", detail: "Unidade 1202", status: "creditado", points: 4200 },
  { id: "m4", date: "2027-02-20", title: "Venda em parceria · One Haus", detail: "Unidade 503 · pontos divididos entre 2 corretores (50%)", status: "creditado", points: 1600 },
  { id: "m5", date: "2027-01-28", title: "Venda · Haus Artefacto", detail: "Unidade 704", status: "creditado", points: 3800 },
];

export type Redemption = {
  id: string; code: string; date: string; brand: string; name: string; variant: string;
  points: number; stage: 1 | 2 | 3 | 4; deliveredAt?: string; note: string;
};
const REDEMPTIONS: Redemption[] = [
  { id: "r1", code: "GA-0042", date: "2027-03-12", brand: "Montblanc", name: "Caneta esferográfica Meisterstück Classique",
    variant: "Versão única", points: 3825, stage: 4, deliveredAt: "2027-04-02", note: "Publicação nas redes validada pela equipe GA." },
];

const RANKING = [
  "Ana Beatriz Coutinho", "Rafael Medeiros", "Juliana Falcão", "Thiago Brandão", "Camila Nóbrega",
  "Eduardo Vilar", "Bruno Lino", "Marina Cavalcanti", "Pedro Ramalho", "Larissa Quirino",
];

export const STAGES = ["Solicitado", "Aprovado", "Em compra", "Entregue"] as const;

export async function getCatalog() { return CATALOG; }
export async function getStatement() { return STATEMENT; }
export async function getRedemptions() { return REDEMPTIONS; }
export async function getRanking() {
  return RANKING.map((name, i) => ({
    pos: i + 1, name, me: name === ME.name,
    initials: name.split(" ").filter((_, k, a) => k === 0 || k === a.length - 1).map((w) => w[0]).join(""),
  }));
}
export async function getPointsSummary() {
  const credited = STATEMENT.filter((r) => r.status === "creditado").reduce((s, r) => s + r.points, 0);
  const pending = STATEMENT.filter((r) => r.status === "pendente").reduce((s, r) => s + r.points, 0);
  const redeemed = -STATEMENT.filter((r) => r.status === "debitado").reduce((s, r) => s + r.points, 0);
  return { available: ME.balance, pending, accumulated: credited + pending, redeemed };
}
export const nf = (n: number) => n.toLocaleString("pt-BR");