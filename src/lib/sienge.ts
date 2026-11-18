import "server-only";

// Leitura (somente GET) da API pública do Sienge.
type Json = Record<string, unknown>;

function conf() {
  const sub = process.env.SIENGE_SUBDOMAIN, user = process.env.SIENGE_API_USER, pass = process.env.SIENGE_API_PASSWORD;
  if (!sub || !user || !pass) throw new Error("Credenciais do Sienge não configuradas (SIENGE_SUBDOMAIN, SIENGE_API_USER, SIENGE_API_PASSWORD).");
  return { base: `https://api.sienge.com.br/${sub}/public/api/v1`, auth: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64") };
}

async function get(path: string, tries = 3): Promise<Json> {
  const { base, auth } = conf();
  for (let i = 1; ; i++) {
    const r = await fetch(base + path, { headers: { Authorization: auth, Accept: "application/json" }, cache: "no-store" });
    if (r.ok) return (await r.json()) as Json;
    if ((r.status === 429 || r.status >= 500) && i < tries) { await new Promise((ok) => setTimeout(ok, 1500 * i)); continue; }
    throw new Error(`Sienge respondeu ${r.status} em ${path.split("?")[0]}${r.status === 403 ? " (sem permissão para esta área)" : ""}`);
  }
}

export type SiengeContract = {
  id: number; number: string; situation: string; contractDate: string; value: number; totalSellingValue: number;
  enterpriseName: string; brokers?: { id: number; main?: boolean }[] | null;
  salesContractCustomers?: { name: string; main?: boolean }[]; salesContractUnits?: { name: string; main?: boolean }[];
};

/** Todos os contratos de venda com data a partir de `since` (YYYY-MM-DD). */
export async function fetchContracts(since: string): Promise<SiengeContract[]> {
  const out: SiengeContract[] = [];
  let offset = 0, total = Infinity;
  while (offset < total) {
    const j = await get(`/sales-contracts?limit=100&offset=${offset}`);
    const res = (j.results as SiengeContract[]) ?? [];
    total = Number((j.resultSetMetadata as Json | undefined)?.count ?? res.length);
    if (res.length === 0) break;
    for (const c of res) if (c.contractDate && c.contractDate >= since) out.push(c);
    offset += res.length;
  }
  return out;
}

export type SiengeCreditor = { id: number; name: string; tradeName?: string; cpf?: string; cnpj?: string; broker?: boolean; active?: boolean };

export async function fetchCreditor(id: number): Promise<SiengeCreditor> {
  return (await get(`/creditors/${id}`)) as unknown as SiengeCreditor;
}
