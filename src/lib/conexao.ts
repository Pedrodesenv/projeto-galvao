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
export type CatalogItem = {
  id: string; brand: string; name: string; points: number; category: CatCategory; limited?: boolean;
  /** Página do item no site oficial da marca. */
  url?: string;
};

/** Foto do item: salve em public/wishlist/<id>.jpg. Enquanto não existir, o cartão mostra um ícone. */
export const catalogImage = (id: string) => `/wishlist/${id}.jpg`;

const c = (id: string, brand: string, name: string, points: number, category: CatCategory, limited = false, url?: string): CatalogItem =>
  ({ id, brand, name, points, category, limited, url });

/** Catálogo oficial da Wishlist GA (planilha da Galvão Amorim, 30 itens). Pontos = valor estimado do prêmio. */
const CATALOG: CatalogItem[] = [
  c("tb-parfum", "Tania Bulhões", "Chá Branco Eau de Parfum 80ml com Notas Cítricas e Frasco Autoral", 550, "beleza", false, "https://www.taniabulhoes.com.br/cha-branco-eau-de-parfum-80ml/p"),
  c("tb-pratos", "Tania Bulhões", "Set Pratos de Sobremesa Borboleta em Porcelana Pintada à Mão (3 peças)", 680, "casa", false, "https://www.taniabulhoes.com.br/casa/mesa/pratos/sets-de-pratos"),
  c("tb-kit", "Tania Bulhões", "Kit Hidratante & Sabonete Perfumado Chá Branco 150g com Caixa Especial", 730, "beleza", false, "https://www.taniabulhoes.com.br/perfumes/kits-presenteaveis"),
  c("tb-difusor", "Tania Bulhões", "Difusor de Ambiente Porcelana Chá Branco (290ml)", 1150, "casa", false, "https://www.taniabulhoes.com.br/"),
  c("mb-esfero", "Montblanc", "Caneta Esferográfica Meisterstück Classique Revestida a Ouro", 3825, "escrita", false, "https://www.montblanc.com.br/caneta-esferografica-meisterstuck-classique-revestida-a-ouro-132453/p"),
  c("rw-lite", "Rimowa", "Mala de Bordo Essential Lite Cabin U (Verde Jade / Preta)", 4850, "viagem", false, "https://www.rimowa.com/br/pt/luggage/colour/green/cabin-u/82350181.html"),
  c("hm-oran", "Hermès", "Sandália Feminina Oran Couro Bezerro Box (Gold / Noir / Blanc)", 6200, "acessorios", false, "https://www.hermes.com/br/pt/product/sandalia-oran-H021056Zv01/"),
  c("rw-essential", "Rimowa", "Mala de Bordo Essential Cabin Policarbonato Alta Resistência", 6300, "viagem", false, "https://www.rimowa.com/br/pt/cabin-size/"),
  c("tb-oasis", "Tania Bulhões", "Aparelho de Jantar Oásis em Porcelana 18 Peças", 6360, "casa", false, "https://www.taniabulhoes.com.br/"),
  c("hm-kelly18", "Hermès", "Cinto Feminino Kelly 18 em Couro Epsom Fivela Ouro/Paládio", 6800, "acessorios", false, "https://www.hermes.com/br/pt/product/cinto-kelly-18-H069853CC01/"),
  c("hm-rev24", "Hermès", "Cinto Feminino Reversível Couro 24 mm com Fivela Parade", 7075, "acessorios", false, "https://www.hermes.com/br/pt/category/feminino/cintos/"),
  c("mb-tinteiro", "Montblanc", "Caneta Tinteiro Meisterstück LeGrand Revestida a Platina", 7400, "escrita", false, "https://www.montblanc.com.br/caneta-tinteiro-meisterstuck-legrand-revestida-a-platina-mstfplglat/p"),
  c("hm-rev32", "Hermès", "Cinto Masculino Reversível Couro 32 mm com Fivela H Guillochée", 7700, "acessorios", false, "https://www.hermes.com/br/pt/category/masculino/cintos/"),
  c("hm-rev38", "Hermès", "Cinto Masculino Reversível Couro 38 mm com Fivela H Jumping", 8900, "acessorios", false, "https://www.hermes.com/br/pt/category/masculino/cintos/"),
  c("hotel-fds", "Rosewood São Paulo", "02 Diárias Fim de Semana Casal/Acompanhante em Suíte com Café da Manhã", 9800, "viagem", true, "https://www.rosewoodhotels.com/pt/sao-paulo"),
  c("rw-original", "Rimowa", "Mala de Bordo Original Cabin em Alumínio Anodizado Icônico", 9850, "viagem", false, "https://www.rimowa.com/br/pt/toda-malas/"),
  c("rimowa-classic", "Rimowa", "Mala de Bordo Classic Cabin em Alumínio e Alças de Couro Feitas à Mão", 10500, "viagem", false, "https://www.rimowa.com/br/pt/prata/"),
  c("macbook-air", "Apple", "MacBook Air 13 pol. Chip Apple Silicon (16GB RAM, 512GB SSD)", 12499, "tecnologia", false, "https://www.apple.com/br/shop/buy-mac/macbook-air"),
  c("sl-loulou-mini", "Saint Laurent", "Bolsa YSL Loulou Mini em Couro de Cordeiro Matelassê", 14000, "bolsas", false, "https://www.ysl.com/pt-br/pr/loulou-mini-em-couro-de-cordeiro-860628AAEAX2357.html"),
  c("ip18-promax", "Apple", "iPhone 18 Pro Max 512GB Titânio com Tela 6,9 pol. e Apple Intelligence", 14499, "tecnologia", false, "https://www.apple.com/br/shop/buy-iphone/iphone-18-pro"),
  c("hm-oran-esp", "Hermès", "Sandália Feminina Oran em Couro Texturizado / Nobre Especial", 15000, "acessorios", false, "https://www.hermes.com/br/pt/product/sandalia-oran-H091083ZvRC/"),
  c("sl-kate", "Saint Laurent", "Bolsa YSL Kate Pequena em Couro Grain de Poudre com Monograma Dourado", 15990, "bolsas", false, "https://www.ysl.com/pt-br/pr/nova-bolsa-pequena-kate-em-couro-grain-de-poudre-851504AAGBE1000.html"),
  c("sl-loulou", "Saint Laurent", "Bolsa YSL Loulou Pequena em Couro de Cordeiro Matelassê", 16900, "bolsas", false, "https://www.ysl.com/pt-br/pr/loulou-pequena-em-couro-de-cordeiro-matelasse-871618AAE4Y1000.html"),
  c("ip-duo", "Apple", "iPhone Duo 512GB Dobrável (Tela 7,6 pol. Dobrável Super Retina XDR)", 23499, "tecnologia", false, "https://www.apple.com/br/shop/buy-iphone/iphone-duo"),
  c("mbp14", "Apple", "MacBook Pro 14 pol. Chip Apple Silicon Pro Tela Liquid Retina XDR", 23699, "tecnologia", false, "https://www.apple.com/br/shop/buy-mac/macbook-pro"),
  c("aerea-exec", "Companhia aérea parceira", "Passagem Aérea Executiva Internacional EUA/Europa (Ida e Volta - Limite R$ 40 mil)", 40000, "viagem", true, "https://www.latamairlines.com/br/pt"),
  c("rx-28", "Rolex", "Relógio Rolex Oyster Perpetual 28 mm Feminino em Aço Oystersteel", 52100, "relogios", false, "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models"),
  c("rx-31", "Rolex", "Relógio Rolex Oyster Perpetual 31 mm Feminino em Aço Oystersteel", 53100, "relogios", false, "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models"),
  c("rx-36", "Rolex", "Relógio Rolex Oyster Perpetual 36 mm Masculino/Unissex em Aço Oystersteel", 56800, "relogios", false, "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models"),
  c("rx-41", "Rolex", "Relógio Rolex Oyster Perpetual 41 mm Masculino em Aço Oystersteel", 59600, "relogios", false, "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models"),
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