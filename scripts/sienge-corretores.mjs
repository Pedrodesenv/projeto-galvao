// Teste de leitura do Sienge: mostra a ESTRUTURA dos contratos e se o corretor vem junto.
// Não imprime nome, CPF nem valores de clientes.
const sub = process.env.SIENGE_SUBDOMAIN;
const auth = "Basic " + Buffer.from(`${process.env.SIENGE_API_USER}:${process.env.SIENGE_API_PASSWORD}`).toString("base64");
const base = `https://api.sienge.com.br/${sub}/public/api/v1`;

async function get(path) {
  const r = await fetch(base + path, { headers: { Authorization: auth, Accept: "application/json" } });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = t.slice(0, 200); }
  return { status: r.status, j };
}
function shape(v, depth = 0) {
  if (Array.isArray(v)) return v.length ? [shape(v[0], depth + 1)] : [];
  if (v && typeof v === "object") {
    if (depth > 3) return "{...}";
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x, depth + 1)]));
  }
  return v === null ? "null" : typeof v;
}

const { status, j } = await get("/sales-contracts?limit=100&offset=0");
console.log("HTTP", status);
const list = j?.results ?? [];
console.log("contratos lidos:", list.length, "| total no Sienge:", j?.resultSetMetadata?.count);
if (!list.length) { console.log(j); process.exit(); }

console.log("\n--- ESTRUTURA de um contrato (só nomes de campos e tipos) ---");
console.log(JSON.stringify(shape(list[0]), null, 2));

const comCorretor = list.filter((c) => Array.isArray(c.brokers) && c.brokers.length > 0).length;
console.log("\ncontratos com corretor informado:", comCorretor, "de", list.length);
const sit = {};
for (const c of list) sit[c.situation] = (sit[c.situation] ?? 0) + 1;
console.log("situações:", sit);
const datas = list.map((c) => c.contractDate ?? c.issueDate).filter(Boolean).sort();
console.log("datas:", datas[0], "até", datas[datas.length - 1]);

const b = list.find((c) => c.brokers?.length)?.brokers?.[0];
if (b) {
  console.log("\nexemplo de corretor no contrato (campos):", Object.keys(b));
  const id = b.brokerId ?? b.id;
  if (id) {
    const r = await get(`/creditors/${id}`);
    console.log("busca do corretor por id -> HTTP", r.status, "| campos:", typeof r.j === "object" ? Object.keys(r.j) : r.j);
  }
}
