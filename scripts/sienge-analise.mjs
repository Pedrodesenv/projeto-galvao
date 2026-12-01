// Análise SOMENTE LEITURA dos contratos do Sienge, para validar a regra de pontos do Conexão GA.
// Imprime apenas CONTAGENS e PROPORÇÕES. Não imprime nome, CPF, CNPJ, e-mail nem valores individuais.
// Uso: node --env-file=.env.local scripts/sienge-analise.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const sub = process.env.SIENGE_SUBDOMAIN;
const auth = "Basic " + Buffer.from(`${process.env.SIENGE_API_USER}:${process.env.SIENGE_API_PASSWORD}`).toString("base64");
const base = `https://api.sienge.com.br/${sub}/public/api/v1`;
const CICLO_INICIO = "2026-12-16";
const ELEGIVEL_DESDE = "2026-01-01";

let restante = 100; // requisições que ainda restam hoje (limite do Sienge: 100 por dia)
async function get(path) {
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    const r = await fetch(base + path, { headers: { Authorization: auth, Accept: "application/json" } });
    const rem = r.headers.get("x-ratelimit-remaining-day");
    if (rem !== null) restante = Number(rem);
    if (r.status === 429) { await new Promise((x) => setTimeout(x, 4000 * (tentativa + 1))); continue; }
    if (!r.ok) return { status: r.status, j: null };
    return { status: r.status, j: await r.json() };
  }
  return { status: 429, j: null };
}
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "-");
const day = (s) => (s ?? "").slice(0, 10);

// 1) todos os contratos (paginado)
const contratos = [];
for (let offset = 0; ; offset += 200) {
  const { status, j } = await get(`/sales-contracts?limit=200&offset=${offset}`);
  if (status !== 200) { console.error("Erro ao ler contratos, HTTP", status, status === 429 ? "(limite diário de 100 requisições do Sienge esgotado; tente depois das 21h de Brasília)" : ""); process.exit(1); }
  contratos.push(...(j.results ?? []));
  if ((j.results ?? []).length < 200) break;
  await new Promise((r) => setTimeout(r, 1500));
}
console.log("contratos lidos:", contratos.length);

const por = (fn) => contratos.reduce((m, c) => ((m[fn(c)] = (m[fn(c)] ?? 0) + 1), m), {});
console.log("por situação:", por((c) => c.situation));
const datas = contratos.map((c) => day(c.contractDate)).filter(Boolean).sort();
console.log("contractDate:", datas[0], "até", datas.at(-1));
console.log("contractDate diferente de issueDate:", contratos.filter((c) => day(c.contractDate) !== day(c.issueDate)).length);

// 2) corretor nos contratos
const desde = contratos.filter((c) => day(c.contractDate) >= ELEGIVEL_DESDE);
const comCorretor = (c) => Array.isArray(c.brokers) && c.brokers.length > 0;
console.log(`\ncontratos desde ${ELEGIVEL_DESDE}:`, desde.length, "| com corretor:", desde.filter(comCorretor).length, `(${pct(desde.filter(comCorretor).length, desde.length)})`);
console.log("contratos com 2+ corretores (parceria):", contratos.filter((c) => (c.brokers?.length ?? 0) > 1).length);
console.log("contratos com corretor 'main':", contratos.filter((c) => c.brokers?.some((b) => b.main)).length);

const ids = [...new Set(contratos.flatMap((c) => (c.brokers ?? []).map((b) => b.id)))];
console.log("corretores distintos nos contratos:", ids.length);

// 3) quem são esses corretores no cadastro de credores (só tipos de dado, sem valores)
// Cache SEM dados pessoais (só indicadores). Nome começa com ".env" para o git ignorar.
const CACHE = ".env.sienge-cache.json";
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const cred = [];
const credPorId = new Map();
const falhas = {};
let feitas = 0;
const MARGEM = 5; // deixa algumas requisições de reserva para o portal
const elegiveisAgora = new Set(contratos.filter((c) => day(c.contractDate) >= ELEGIVEL_DESDE).flatMap((c) => (c.brokers ?? []).map((b) => b.id)));
const ordem = [...ids].sort((a, b) => Number(elegiveisAgora.has(b)) - Number(elegiveisAgora.has(a)));
let parou = false;
for (const id of ordem) {
  if (!cache[id] && restante <= MARGEM) { parou = true; continue; }
  if (!cache[id]) {
    const x = await get(`/creditors/${id}`);
    if (x.status === 200) {
      const c = x.j;
      cache[id] = {
        cpf: !!c.cpf, cnpj: !!c.cnpj, broker: !!c.broker, active: !!c.active,
        phones: c.phones?.length ?? 0, contacts: c.contacts?.length ?? 0, other: c.otherContactMethods?.length ?? 0,
        contactKeys: Object.keys(c.contacts?.[0] ?? {}), otherKeys: Object.keys(c.otherContactMethods?.[0] ?? {}),
      };
      writeFileSync(CACHE, JSON.stringify(cache));
    } else {
      falhas[x.status] = (falhas[x.status] ?? 0) + 1;
    }
    await new Promise((r) => setTimeout(r, 1200));
    if (++feitas % 20 === 0) console.log(`  consultados ${feitas} credores novos...`);
  }
  if (cache[id]) { credPorId.set(id, cache[id]); cred.push(cache[id]); }
}
console.log("falhas ao buscar credor, por HTTP:", falhas);
console.log("requisições que ainda restam hoje no Sienge:", restante);
if (parou) console.log(`ATENÇÃO: parei para não zerar o limite diário. Faltam ${ids.length - credPorId.size} corretores; rode de novo amanhã e ele continua de onde parou.`);
const soCpf = cred.filter((c) => c.cpf && !c.cnpj).length;
const soCnpj = cred.filter((c) => c.cnpj && !c.cpf).length;
console.log("\ncredores encontrados:", cred.length, "de", ids.length);
console.log("só CPF (pessoa):", soCpf, "| só CNPJ (empresa/imobiliária):", soCnpj, "| ambos:", cred.filter((c) => c.cpf && c.cnpj).length, "| nenhum:", cred.filter((c) => !c.cpf && !c.cnpj).length);
console.log("marcados como corretor (broker=true):", cred.filter((c) => c.broker).length, "| ativos:", cred.filter((c) => c.active).length);
console.log("com telefone:", cred.filter((c) => c.phones > 0).length, "| com contatos:", cred.filter((c) => c.contacts > 0).length, "| outros meios:", cred.filter((c) => c.other > 0).length);
console.log("campos de 'contacts' (só nomes):", (cred.find((c) => c.contacts > 0)?.contactKeys ?? []));
console.log("campos de 'otherContactMethods' (só nomes):", (cred.find((c) => c.other > 0)?.otherKeys ?? []));

// 3b) corretores que venderam desde ELEGIVEL_DESDE (a lista de elegíveis hoje)
const idsElegiveis = [...new Set(desde.filter(comCorretor).flatMap((c) => c.brokers.map((b) => b.id)))];
const achados = idsElegiveis.map((id) => credPorId.get(id)).filter(Boolean);
console.log(`\ncorretores com venda desde ${ELEGIVEL_DESDE}:`, idsElegiveis.length, "| encontrados no cadastro:", achados.length);
console.log("  só CPF:", achados.filter((c) => c.cpf && !c.cnpj).length, "| só CNPJ:", achados.filter((c) => c.cnpj && !c.cpf).length);

// 3c) contractDate x issueDate: qual é a data de assinatura?
const difDias = contratos
  .map((c) => (new Date(day(c.issueDate)) - new Date(day(c.contractDate))) / 86400000)
  .filter(Number.isFinite).sort((a, b) => a - b);
console.log("\nissueDate - contractDate em dias (mín, mediana, máx):", difDias[0], difDias[Math.floor(difDias.length / 2)], difDias.at(-1));
console.log("contratos desde", ELEGIVEL_DESDE, "pelo contractDate:", contratos.filter((c) => day(c.contractDate) >= ELEGIVEL_DESDE).length, "| pelo issueDate:", contratos.filter((c) => day(c.issueDate) >= ELEGIVEL_DESDE).length);
const topo = (c) => day(c.issueDate) > day(c.contractDate) ? "issue depois do contract" : day(c.issueDate) < day(c.contractDate) ? "issue antes do contract" : "iguais";
console.log("relação entre as datas:", por(topo));

// 4) valor da venda e regra dos 10%
const dif = contratos.filter((c) => c.value !== c.totalSellingValue);
console.log("\ncontratos em que value != totalSellingValue:", dif.length, "de", contratos.length);
const razoes = dif.map((c) => c.totalSellingValue / c.value).filter(Number.isFinite).sort((a, b) => a - b);
if (razoes.length) console.log("razão totalSellingValue/value (mín, mediana, máx):", razoes[0].toFixed(3), razoes[Math.floor(razoes.length / 2)].toFixed(3), razoes.at(-1).toFixed(3));

const pago = (c) => (c.paymentConditions ?? []).reduce((s, p) => s + (p.amountPaid ?? 0), 0);
const ativos = contratos.filter((c) => c.situation !== "Cancelado");
console.log("contratos ativos com 10% ou mais pago (pago/value):", ativos.filter((c) => c.value > 0 && pago(c) / c.value >= 0.1).length, "de", ativos.length);
console.log("contratos com comissão vinculada (totalCommission > 0):", contratos.filter((c) => c.linkedCommissions?.totalCommission > 0).length);
console.log("cancelados com cancellationDate:", contratos.filter((c) => c.situation === "Cancelado" && c.cancellationDate).length, "de", contratos.filter((c) => c.situation === "Cancelado").length);
console.log(`\ncontratos com contractDate >= ${CICLO_INICIO} (já dentro do ciclo):`, contratos.filter((c) => day(c.contractDate) >= CICLO_INICIO).length);