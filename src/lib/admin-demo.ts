// Dados de demonstração do painel (os mesmos do protótipo). Trocar por consultas ao banco na integração.
export const ADMIN_SALES = [
  { id: "s5", date: "12/04/2027", who: ["Ana Beatriz Coutinho"], emp: "Haus Artefacto · 1501", vgv: 2400000, status: "pend" as const },
  { id: "s1", date: "30/03/2027", who: ["Bruno Lino"], emp: "The Haus Formosa · 801", vgv: 2800000, status: "pend" as const },
  { id: "s2", date: "05/03/2027", who: ["Bruno Lino"], emp: "Haus Artefacto · 1202", vgv: 2100000, status: "cred" as const },
  { id: "s3", date: "20/02/2027", who: ["Bruno Lino", "Juliana Falcão"], emp: "One Haus · 503", vgv: 1600000, status: "cred" as const },
  { id: "s4", date: "28/01/2027", who: ["Bruno Lino"], emp: "Haus Artefacto · 704", vgv: 1900000, status: "cred" as const },
];
export type SaleStatus = "pend" | "cred" | "est";

export const ORDER_STAGES = ["Solicitado", "Aprovado", "Em compra", "Entregue"] as const;
export const ADMIN_ORDERS = [
  { code: "GA-0045", who: "Juliana Falcão", item: "Hermès · Cinto feminino Kelly 18", variant: "Tamanho: 75", pts: 6800, due: "10/06/2027", stage: 1, post: false },
  { code: "GA-0044", who: "Rafael Medeiros", item: "Apple · MacBook Air 13”", variant: "Versão única", pts: 12499, due: "08/06/2027", stage: 0, post: false },
  { code: "GA-0043", who: "Ana Beatriz Coutinho", item: "Rimowa · Mala de bordo Classic Cabin", variant: "Versão única", pts: 10500, due: "30/05/2027", stage: 2, post: false },
  { code: "GA-0042", who: "Bruno Lino", item: "Montblanc · Caneta Meisterstück Classique", variant: "Versão única", pts: 3825, due: "Entregue 02/04/2027", stage: 3, post: true },
];

export const EV_ACC = { livre: "Evento livre", haus: "Parceiros Haus", convite: "Por convite" } as const;
export type EvAcc = keyof typeof EV_ACC;
export const ADMIN_EVENTS = [
  { id: "e1", date: "24/04/2027", cat: "Lifestyle", title: "Beach tennis & brunch Conexão GA", acc: "livre" as EvAcc, count: 28, total: 40, pend: 3 },
  { id: "e2", date: "06/05/2027", cat: "Educação", title: "Treinamento de produto: Haus Artefacto", acc: "livre" as EvAcc, count: 12, total: 30, pend: 2 },
  { id: "e3", date: "20/05/2027", cat: "Educação", title: "Oficina: negociação no alto padrão", acc: "livre" as EvAcc, count: 15, total: 40, pend: 0 },
  { id: "e4", date: "03/06/2027", cat: "Networking", title: "Visita técnica às obras e café com a engenharia", acc: "haus" as EvAcc, count: 14, total: 20, pend: 0 },
  { id: "e5", date: "17/06/2027", cat: "Lifestyle", title: "Jantar harmonizado com a diretoria", acc: "haus" as EvAcc, count: 24, total: 24, pend: 0 },
  { id: "e6", date: "01/07/2027", cat: "Networking", title: "Conselho de Projetos GA", acc: "convite" as EvAcc, count: 6, total: 10, pend: 0 },
];
export const EV_POOL = ["Ana Beatriz Coutinho", "Rafael Medeiros", "Juliana Falcão", "Thiago Brandão", "Camila Nóbrega", "Eduardo Vilar", "Bruno Lino", "Marina Cavalcanti", "Pedro Ramalho", "Larissa Quirino", "Gustavo Lacerda", "Renata Albuquerque", "Diego Montenegro", "Patrícia Wanderley", "Marcelo Dantas", "Fernanda Toscano", "Lucas Gadelha", "Beatriz Maia", "André Cunha Lima", "Carolina Figueiredo", "Rodrigo Batista", "Isabela Pessoa", "Vinícius Araújo", "Natália Brito", "Felipe Araújo", "Sofia Medeiros", "Caio Vasconcelos"];

export const ADMIN_COMS = [
  { id: "k1", title: "Tabelas de abril disponíveis", cat: "Novidades", pub: "Todos", date: "14/04/2027", car: true },
  { id: "k7", title: "Exclusivo Parceiros Haus: visita técnica às obras", cat: "Eventos", pub: "Parceiros Haus", date: "12/04/2027", car: false },
  { id: "k2", title: "Inscrições abertas: treinamento de produto Haus Artefacto", cat: "Eventos", pub: "Todos", date: "10/04/2027", car: true },
  { id: "k3", title: "Pontos de março creditados", cat: "Avisos", pub: "Parceiros Haus", date: "05/04/2027", car: false },
  { id: "k4", title: "Recebeu seu prêmio? Publique e marque a GA", cat: "Avisos", pub: "Parceiros Haus", date: "28/03/2027", car: false },
  { id: "k5", title: "Passagens e hospedagens com valor-limite", cat: "Novidades", pub: "Todos", date: "01/03/2027", car: false },
  { id: "k6", title: "Bem-vindo ao Conexão GA", cat: "Programa", pub: "Todos", date: "16/12/2026", car: false },
];

/** Contagens usadas nos selos do menu e nos cartões da visão geral (até a integração). */
export const DEMO_COUNTS = {
  vendas: ADMIN_SALES.filter((s) => s.status === "pend").length,
  resgates: ADMIN_ORDERS.filter((o) => o.stage < 3).length,
  eventos: ADMIN_EVENTS.reduce((a, e) => a + e.pend, 0),
};

export const fmt = (n: number) => Number(n).toLocaleString("pt-BR");
export const money = (n: number) => "R$ " + Number(n).toLocaleString("pt-BR");
export const num = (t: string) => Number(String(t || "").replace(/[^0-9-]/g, "")) || 0;
