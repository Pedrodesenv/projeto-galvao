// Descobre quais áreas do Sienge o usuário de API consegue ler. Não imprime dados pessoais.
const sub = process.env.SIENGE_SUBDOMAIN;
const auth = "Basic " + Buffer.from(`${process.env.SIENGE_API_USER}:${process.env.SIENGE_API_PASSWORD}`).toString("base64");
const base = `https://api.sienge.com.br/${sub}/public/api`;
async function get(path) {
  const r = await fetch(base + path, { headers: { Authorization: auth, Accept: "application/json" } });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = null; }
  return { status: r.status, j, t };
}
const c = await get("/v1/sales-contracts?limit=100&offset=0");
const list = c.j?.results ?? [];
const brokerId = list.find((x) => x.brokers?.length)?.brokers[0].id;
const clientId = list[0]?.salesContractCustomers?.[0]?.id;
const contractId = list.find((x) => x.brokers?.length)?.id;
console.log("brokerId encontrado:", !!brokerId, "| contrato com corretor:", contractId);
const tests = [
  ["brokers (lista)", "/v1/brokers?limit=1"],
  ["brokers/{id}", `/v1/brokers/${brokerId}`],
  ["creditors (lista)", "/v1/creditors?limit=1"],
  ["creditors/{id}", `/v1/creditors/${brokerId}`],
  ["customers (lista)", "/v1/customers?limit=1"],
  ["customers/{id}", `/v1/customers/${clientId}`],
  ["commissions", `/v1/commissions?limit=1`],
  ["sales-contracts/{id}", `/v1/sales-contracts/${contractId}`],
  ["sales-contracts/{id}/brokers", `/v1/sales-contracts/${contractId}/brokers`],
  ["v2 sales-contracts/{id}", `/v2/sales-contracts/${contractId}`],
  ["enterprises", "/v1/enterprises?limit=1"],
];
for (const [nome, p] of tests) {
  const r = await get(p);
  const campos = r.j && typeof r.j === "object" ? Object.keys(r.j.results?.[0] ?? r.j).slice(0, 12).join(",") : "";
  const msg = r.status >= 400 ? (r.j?.message ?? r.t.slice(0, 120)) : "";
  console.log(String(r.status).padEnd(4), nome.padEnd(30), msg, campos && r.status < 300 ? "campos: " + campos : "");
}
