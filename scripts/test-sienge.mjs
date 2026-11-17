const sub = process.env.SIENGE_SUBDOMAIN;
const auth = Buffer.from(
  `${process.env.SIENGE_API_USER}:${process.env.SIENGE_API_PASSWORD}`
).toString("base64");

const url = `https://api.sienge.com.br/${sub}/public/api/v1/sales-contracts?limit=200`;
const res = await fetch(url, { headers: { Authorization: `Basic ${auth}` } });
console.log("Status:", res.status);
const json = await res.json();
const items = json.results ?? [];

const porSituacao = {};
for (const c of items) porSituacao[c.situation] = (porSituacao[c.situation] ?? 0) + 1;
console.log("Contratos lidos:", items.length);
console.log("Por situação:", porSituacao);

const c0 = items[0];
console.log("Links do contrato:", c0.links?.map((l) => l.rel));
console.log("Campos do cliente:", Object.keys(c0.salesContractCustomers?.[0] ?? {}));
console.log("Campos da unidade:", Object.keys(c0.salesContractUnits?.[0] ?? {}));