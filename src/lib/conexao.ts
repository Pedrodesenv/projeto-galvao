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
  /** Texto longo da página do evento. */
  long?: string;
  /** "Palestrante" ou "Anfitriões". */
  speakerLabel?: string;
  speaker?: string;
  role?: string;
  program?: { time: string; title: string }[];
};
export type Development = {
  id: string;
  name: string;
  address: string;
  district: string;
  status: "lancamento" | "em_obras" | "entregue";
  /** Versão vigente da tabela de vendas, ex.: "abril/2027". */
  priceSheet: string;
  /** Data da última atualização da tabela (ISO). */
  priceSheetDate: string;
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
    priceSheetDate: "2027-04-01",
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
    priceSheetDate: "2027-04-01",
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
    priceSheetDate: "2027-04-01",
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
    body: "Corretores com CRECI ativo, após conferência da Galvão Amorim. Todos entram como Parceiro GA; a primeira venda efetivada torna o corretor Parceiro Haus, categoria que se mantém. A participação é individual, pelo próprio CPF/CRECI.",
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

const EVENT_EXTRA: Record<string, Pick<PortalEvent, "long" | "speakerLabel" | "speaker" | "role" | "program">> = {
  "e-001": { speakerLabel: "Anfitriões", speaker: "Equipe comercial Galvão Amorim", role: "Recepção e organização do encontro",
    long: "Uma manhã leve para aproximar corretores parceiros e o time comercial da Galvão Amorim. Partidas em duplas para todos os níveis, seguidas de brunch e conversa sem pauta.",
    program: [{ time: "8h", title: "Check-in e aquecimento" }, { time: "8h30", title: "Partidas em duplas" }, { time: "10h30", title: "Brunch e networking" }] },
  "e-002": { speakerLabel: "Palestrante", speaker: "[Nome do arquiteto responsável]", role: "Arquitetura do projeto Haus Artefacto",
    long: "Treinamento completo do Haus Artefacto: conceito, implantação, plantas e diferenciais, com a equipe de arquitetura do projeto. Você sai com os argumentos de venda e as respostas para as dúvidas mais comuns dos clientes.",
    program: [{ time: "19h", title: "Boas-vindas" }, { time: "19h15", title: "Conceito e implantação" }, { time: "20h", title: "Plantas e diferenciais" }, { time: "20h40", title: "Perguntas e coquetel" }] },
  "e-003": { speakerLabel: "Palestrante", speaker: "[Nome do palestrante convidado]", role: "Especialista em negociação de alto padrão",
    long: "Oficina prática sobre como conduzir objeções, prazos e condições em vendas de ticket alto. Formato em grupos, com casos reais do mercado de João Pessoa.",
    program: [{ time: "9h", title: "Abertura" }, { time: "9h15", title: "Objeções no ticket alto" }, { time: "10h30", title: "Exercícios em grupo" }, { time: "11h30", title: "Encerramento" }] },
  "e-004": { speakerLabel: "Anfitriões", speaker: "Equipe de engenharia Galvão Amorim", role: "Obra do One Haus · Altiplano",
    long: "Visita guiada ao canteiro do One Haus, com explicação das etapas da obra, padrões construtivos e acabamentos. Ideal para responder com segurança às perguntas técnicas dos clientes.",
    program: [{ time: "8h30", title: "Café de boas-vindas" }, { time: "9h", title: "Visita guiada ao canteiro" }, { time: "10h30", title: "Perguntas técnicas" }] },
  "e-005": { speakerLabel: "Anfitriões", speaker: "Diretoria Galvão Amorim", role: "Encontro exclusivo com parceiros",
    long: "Um jantar intimista entre Parceiros Haus e a diretoria da Galvão Amorim, com menu harmonizado e conversa sobre os próximos passos da construtora.",
    program: [{ time: "20h", title: "Recepção" }, { time: "20h30", title: "Jantar harmonizado" }] },
  "e-006": { speakerLabel: "Condução", speaker: "Diretoria e equipe de produto", role: "Desenvolvimento de novos empreendimentos",
    long: "Corretores convidados contribuem com a visão de mercado na concepção dos próximos produtos da Galvão Amorim: perfil de cliente, plantas, metragens e diferenciais.",
    program: [{ time: "15h", title: "Panorama de mercado" }, { time: "15h45", title: "Discussão dos próximos produtos" }, { time: "17h", title: "Encerramento" }] },
};

export async function getEvents(): Promise<PortalEvent[]> {
  return EVENTS.map((e) => ({ ...e, ...EVENT_EXTRA[e.id] }));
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

const MONTHS_LONG = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** "2027-05-06" → "Quinta-feira, 6 de maio de 2027" */
export function dateLong(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" });
  return `${wd.charAt(0).toUpperCase()}${wd.slice(1)}, ${d} de ${MONTHS_LONG[m - 1]} de ${y}`;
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

export const ME = { name: "Bruno Lino", initials: "BL", rank: 7, rankUpdated: "2027-04-15", balance: 0 };

export type CatCategory = "relogios" | "bolsas" | "acessorios" | "tecnologia" | "viagem" | "casa" | "beleza" | "escrita";
export const CAT_LABEL: Record<CatCategory, string> = {
  relogios: "Relógios", bolsas: "Bolsas", acessorios: "Acessórios & calçados", tecnologia: "Tecnologia",
  viagem: "Viagem", casa: "Casa & mesa", beleza: "Beleza", escrita: "Escrita",
};
export type ProductIconKey = "watch" | "bag" | "phone" | "laptop" | "suitcase" | "plane" | "hotel" | "pen" | "perfume" | "plate" | "belt" | "sandal";
export type VariantGroup = { label: string; options: string[] };
export type CatalogItem = {
  id: string; brand: string; name: string; points: number; category: CatCategory; limited?: boolean;
  desc: string; icon: ProductIconKey; variants?: VariantGroup[];
  /** Página do item no site oficial da marca. */
  url?: string;
};

/** Foto do item: salve em public/wishlist/<id>.jpg. Enquanto não existir, o cartão mostra um ícone. */
export const catalogImage = (id: string) => `/wishlist/${id}.jpg`;

const CATALOG_URL: Record<string, string> = {
  "tb-parfum": "https://www.taniabulhoes.com.br/cha-branco-eau-de-parfum-80ml/p",
  "tb-pratos": "https://www.taniabulhoes.com.br/casa/mesa/pratos/sets-de-pratos",
  "tb-kit": "https://www.taniabulhoes.com.br/perfumes/kits-presenteaveis",
  "tb-difusor": "https://www.taniabulhoes.com.br/",
  "mb-esfero": "https://www.montblanc.com.br/caneta-esferografica-meisterstuck-classique-revestida-a-ouro-132453/p",
  "rw-lite": "https://www.rimowa.com/br/pt/luggage/colour/green/cabin-u/82350181.html",
  "hm-oran": "https://www.hermes.com/br/pt/product/sandalia-oran-H021056Zv01/",
  "rw-essential": "https://www.rimowa.com/br/pt/cabin-size/",
  "tb-oasis": "https://www.taniabulhoes.com.br/",
  "hm-kelly18": "https://www.hermes.com/br/pt/product/cinto-kelly-18-H069853CC01/",
  "hm-rev24": "https://www.hermes.com/br/pt/category/feminino/cintos/",
  "mb-tinteiro": "https://www.montblanc.com.br/caneta-tinteiro-meisterstuck-legrand-revestida-a-platina-mstfplglat/p",
  "hm-rev32": "https://www.hermes.com/br/pt/category/masculino/cintos/",
  "hm-rev38": "https://www.hermes.com/br/pt/category/masculino/cintos/",
  "hotel-fds": "https://www.rosewoodhotels.com/pt/sao-paulo",
  "rw-original": "https://www.rimowa.com/br/pt/toda-malas/",
  "rimowa-classic": "https://www.rimowa.com/br/pt/prata/",
  "macbook-air": "https://www.apple.com/br/shop/buy-mac/macbook-air",
  "sl-loulou-mini": "https://www.ysl.com/pt-br/pr/loulou-mini-em-couro-de-cordeiro-860628AAEAX2357.html",
  "ip18-promax": "https://www.apple.com/br/shop/buy-iphone/iphone-18-pro",
  "hm-oran-esp": "https://www.hermes.com/br/pt/product/sandalia-oran-H091083ZvRC/",
  "sl-kate": "https://www.ysl.com/pt-br/pr/nova-bolsa-pequena-kate-em-couro-grain-de-poudre-851504AAGBE1000.html",
  "sl-loulou": "https://www.ysl.com/pt-br/pr/loulou-pequena-em-couro-de-cordeiro-matelasse-871618AAE4Y1000.html",
  "ip-duo": "https://www.apple.com/br/shop/buy-iphone/iphone-duo",
  "mbp14": "https://www.apple.com/br/shop/buy-mac/macbook-pro",
  "aerea-exec": "https://www.latamairlines.com/br/pt",
  "rx-28": "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models",
  "rx-31": "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models",
  "rx-36": "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models",
  "rx-41": "https://www.rolex.com/pt-br/watches/oyster-perpetual/all-models"
};

const COR_SANDALIA: VariantGroup = { label: "Cor", options: ["Gold", "Noir", "Blanc"] };
const TAM_SANDALIA: VariantGroup = { label: "Tamanho", options: ["35", "36", "37", "38", "39", "40"] };
const TAM_CINTO_F: VariantGroup = { label: "Tamanho", options: ["70", "75", "80", "85", "90"] };
const TAM_CINTO_M: VariantGroup = { label: "Tamanho", options: ["85", "90", "95", "100", "105", "110"] };

const c = (
  id: string, brand: string, name: string, points: number, category: CatCategory, icon: ProductIconKey, desc: string,
  opts: { limited?: boolean; variants?: VariantGroup[] } = {},
): CatalogItem => ({ id, brand, name, points, category, icon, desc, url: CATALOG_URL[id], ...opts });

const CATALOG: CatalogItem[] = [
  c("tb-parfum", "Tania Bulhões", "Eau de Parfum Chá Branco 80 ml", 550, "beleza", "perfume", "Fragrância com notas cítricas em frasco autoral."),
  c("tb-pratos", "Tania Bulhões", "Set de pratos de sobremesa Borboleta", 680, "casa", "plate", "Três pratos em porcelana pintada à mão."),
  c("tb-kit", "Tania Bulhões", "Kit hidratante e sabonete Chá Branco", 730, "beleza", "perfume", "Sabonete perfumado de 150 g e hidratante em caixa especial."),
  c("tb-difusor", "Tania Bulhões", "Difusor de ambiente Chá Branco 290 ml", 1150, "casa", "perfume", "Difusor em porcelana com a fragrância Chá Branco."),
  c("mb-esfero", "Montblanc", "Caneta esferográfica Meisterstück Classique", 3825, "escrita", "pen", "Clássico da Montblanc com acabamento revestido a ouro."),
  c("rw-lite", "Rimowa", "Mala de bordo Essential Lite Cabin U", 4850, "viagem", "suitcase", "Mala de bordo ultraleve em policarbonato.", { variants: [{ label: "Cor", options: ["Verde Jade", "Preta"] }] }),
  c("hm-oran", "Hermès", "Sandália feminina Oran em couro Box", 6200, "acessorios", "sandal", "A icônica Oran em couro de bezerro Box.", { variants: [COR_SANDALIA, TAM_SANDALIA] }),
  c("rw-essential", "Rimowa", "Mala de bordo Essential Cabin", 6300, "viagem", "suitcase", "Policarbonato de alta resistência, tamanho cabine."),
  c("tb-oasis", "Tania Bulhões", "Aparelho de jantar Oásis", 6360, "casa", "plate", "Aparelho de jantar em porcelana com 18 peças."),
  c("hm-kelly18", "Hermès", "Cinto feminino Kelly 18", 6800, "acessorios", "belt", "Couro Epsom com fivela em ouro ou paládio.", { variants: [TAM_CINTO_F] }),
  c("hm-rev24", "Hermès", "Cinto feminino reversível 24 mm", 7075, "acessorios", "belt", "Couro reversível com fivela Parade.", { variants: [TAM_CINTO_F] }),
  c("mb-tinteiro", "Montblanc", "Caneta tinteiro Meisterstück LeGrand", 7400, "escrita", "pen", "Caneta tinteiro com acabamento revestido a platina."),
  c("hm-rev32", "Hermès", "Cinto masculino reversível 32 mm", 7700, "acessorios", "belt", "Couro reversível com fivela H Guillochée.", { variants: [TAM_CINTO_M] }),
  c("hm-rev38", "Hermès", "Cinto masculino reversível 38 mm", 8900, "acessorios", "belt", "Couro reversível com fivela H Jumping.", { variants: [TAM_CINTO_M] }),
  c("hotel-fds", "Rosewood São Paulo", "Fim de semana para dois", 9800, "viagem", "hotel", "Duas diárias em suíte para casal ou acompanhante, com café da manhã.", { limited: true }),
  c("rw-original", "Rimowa", "Mala de bordo Original Cabin", 9850, "viagem", "suitcase", "A mala icônica em alumínio anodizado."),
  c("rimowa-classic", "Rimowa", "Mala de bordo Classic Cabin", 10500, "viagem", "suitcase", "Alumínio com alças de couro feitas à mão."),
  c("macbook-air", "Apple", 'MacBook Air 13”', 12499, "tecnologia", "laptop", "Chip Apple Silicon, 16 GB de memória e 512 GB de armazenamento."),
  c("sl-loulou-mini", "Saint Laurent", "Bolsa Loulou Mini", 14000, "bolsas", "bag", "Couro de cordeiro matelassê."),
  c("ip18-promax", "Apple", "iPhone 18 Pro Max 512 GB", 14499, "tecnologia", "phone", "Titânio, tela de 6,9” e Apple Intelligence."),
  c("hm-oran-esp", "Hermès", "Sandália feminina Oran em couro especial", 15000, "acessorios", "sandal", "A Oran em couro texturizado nobre.", { variants: [TAM_SANDALIA] }),
  c("sl-kate", "Saint Laurent", "Bolsa Kate pequena", 15990, "bolsas", "bag", "Couro grain de poudre com monograma dourado."),
  c("sl-loulou", "Saint Laurent", "Bolsa Loulou pequena", 16900, "bolsas", "bag", "Couro de cordeiro matelassê."),
  c("ip-duo", "Apple", "iPhone Duo 512 GB", 23499, "tecnologia", "phone", "iPhone dobrável com tela Super Retina XDR de 7,6”."),
  c("mbp14", "Apple", 'MacBook Pro 14”', 23699, "tecnologia", "laptop", "Chip Apple Silicon Pro e tela Liquid Retina XDR."),
  c("aerea-exec", "Companhia aérea parceira", "Passagem executiva internacional", 40000, "viagem", "plane", "Ida e volta para EUA ou Europa, até 40.000 pts.", { limited: true }),
  c("rx-28", "Rolex", "Oyster Perpetual 28 mm", 52100, "relogios", "watch", "Feminino, em aço Oystersteel."),
  c("rx-31", "Rolex", "Oyster Perpetual 31 mm", 53100, "relogios", "watch", "Feminino, em aço Oystersteel."),
  c("rx-36", "Rolex", "Oyster Perpetual 36 mm", 56800, "relogios", "watch", "Masculino ou unissex, em aço Oystersteel."),
  c("rx-41", "Rolex", "Oyster Perpetual 41 mm", 59600, "relogios", "watch", "Masculino, em aço Oystersteel."),
];

export type StatementStatus = "pendente" | "creditado" | "debitado";
export type StatementRow = { id: string; date: string; title: string; detail: string; status: StatementStatus; points: number };
const STATEMENT: StatementRow[] = [];

export type Redemption = {
  id: string; code: string; date: string; brand: string; name: string; variant: string;
  points: number; stage: 1 | 2 | 3 | 4; deliveredAt?: string; note: string;
  icon?: ProductIconKey;
  /** Prazo de entrega (ISO). */
  due?: string;
  postDone?: boolean;
};
const REDEMPTIONS: Redemption[] = [];

const RANKING = [
  "Ana Beatriz Coutinho", "Rafael Medeiros", "Juliana Falcão", "Thiago Brandão", "Camila Nóbrega",
  "Eduardo Vilar", "Bruno Lino", "Marina Cavalcanti", "Pedro Ramalho", "Larissa Quirino",
  "Gustavo Lacerda", "Renata Albuquerque", "Diego Montenegro", "Patrícia Wanderley", "Marcelo Dantas",
  "Fernanda Toscano", "Lucas Gadelha", "Beatriz Maia", "André Cunha Lima", "Carolina Figueiredo",
  "Rodrigo Batista", "Isabela Pessoa", "Vinícius Araújo", "Natália Brito",
];
/** Posições que cada corretor subiu (+) ou desceu (−) desde a última atualização. */
const RANK_MOVES = [0, 1, -1, 2, 0, -2, 2, -1, 1, 0, 3, -2, 0, 1, -1, 0, 2, -3, 0, 1, -1, 0, 0, -1];

export const STAGES = ["Solicitado", "Aprovado", "Em compra", "Entregue"] as const;

export async function getCatalog() { return CATALOG; }
export async function getStatement() { return STATEMENT; }
export async function getRedemptions() { return REDEMPTIONS; }
export async function getRanking() {
  return RANKING.map((name, i) => ({
    pos: i + 1, name, me: name === ME.name, move: RANK_MOVES[i] ?? 0,
    initials: name.split(" ").filter((_, k, a) => k === 0 || k === a.length - 1).map((w) => w[0]).join(""),
  }));
}
export async function getPointsSummary() {
  const credited = STATEMENT.filter((r) => r.status === "creditado").reduce((s, r) => s + r.points, 0);
  const pending = STATEMENT.filter((r) => r.status === "pendente").reduce((s, r) => s + r.points, 0);
  const redeemed = -STATEMENT.filter((r) => r.status === "debitado").reduce((s, r) => s + r.points, 0);
  return { available: ME.balance, pending, accumulated: credited, redeemed };
}
export const nf = (n: number) => n.toLocaleString("pt-BR");