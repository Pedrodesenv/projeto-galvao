// Remove os cadastros de teste e avulsos (corretor + login completo).
//
//   Simulação (não apaga nada):  node --env-file=.env.local scripts/limpar-testes.mjs
//   Executar de verdade:         node --env-file=.env.local scripts/limpar-testes.mjs --apagar
//
// Rode DEPOIS do limpar-sienge.mjs.
import pg from "pg";
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const EMAILS = [
  "teste.senha@virtusconsultoria.com.br",
  "teste.senha2@virtusconsultoria.com.br",
  "teste.senha3@virtusconsultoria.com.br",
  "teste.senha4@virtusconsultoria.com.br",
  "demo.corretor@virtusconsultoria.com.br",
  "administrativoferreira@gmail.com", // Marcel Santiago
  "rafaellaobr@gmail.com",            // Rafaella Oliveira
];

const APAGAR = process.argv.includes("--apagar");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const q = async (sql, p = []) => (await db.query(sql, p)).rows;
const cols = async (t) => (await q(`select column_name c from information_schema.columns
  where table_schema='public' and table_name=$1`, [t])).map((r) => r.c);
const pick = (list, opts) => opts.find((o) => list.includes(o));

// Descobre os nomes das colunas de ligação (better-auth pode usar userId ou user_id).
const accUser = pick(await cols("account"), ["userId", "user_id"]);
const sesUser = pick(await cols("session"), ["userId", "user_id"]);
const profCols = await cols("profiles");
const profUser = pick(profCols, ["user_id", "userId", "id"]);
const sigCols = await cols("broker_signups");

const lower = EMAILS.map((e) => e.toLowerCase());
const users = await q(`select id, email, name from "user" where lower(email) = any($1)`, [lower]);
const uids = users.map((u) => u.id);
const profiles = await q(`select * from profiles where "${profUser}"::text = any($1::text[])`, [uids.map(String)]);
const pids = profiles.map((p) => String(p.id));
const brokers = await q(`select * from brokers where lower(email) = any($1)
  or (profile_id is not null and profile_id::text = any($2::text[]))`, [lower, pids]);
const bids = brokers.map((b) => String(b.id));
const signups = await q(`select * from broker_signups where lower(email) = any($1)
  ${sigCols.includes("profile_id") ? `or (profile_id is not null and profile_id::text = any($2::text[]))` : ""}`,
  sigCols.includes("profile_id") ? [lower, pids] : [lower]);

const count = async (t, c, ids) => ids.length
  ? (await q(`select count(*)::int n from ${t} where "${c}"::text = any($1::text[])`, [ids]))[0].n : 0;
const vendas = await count("sales", "broker_id", bids);
const pontos = await count("point_ledger", "broker_id", bids);
const resgates = await count("redemption_requests", "broker_id", bids);

console.log("\n=== Encontrados ===");
console.table(EMAILS.map((e) => ({
  email: e,
  login: users.some((u) => u.email.toLowerCase() === e.toLowerCase()) ? "sim" : "não",
  corretor: brokers.some((b) => (b.email || "").toLowerCase() === e.toLowerCase()) ? "sim" : "não",
})));
console.table([
  { tabela: "user", linhas: users.length }, { tabela: "profiles", linhas: profiles.length },
  { tabela: "brokers", linhas: brokers.length }, { tabela: "broker_signups", linhas: signups.length },
  { tabela: "sales (ligadas)", linhas: vendas }, { tabela: "point_ledger (ligados)", linhas: pontos },
  { tabela: "redemption_requests (ligados)", linhas: resgates },
]);

if (vendas || pontos || resgates) {
  console.log("\n!! Há vendas, pontos ou resgates ligados. Rode antes o limpar-sienge.mjs ou mande este print. Nada foi apagado.");
  await db.end(); process.exit(1);
}
if (!APAGAR) {
  console.log("\nSIMULAÇÃO: nada foi apagado. Para apagar de verdade, rode de novo com --apagar no final.");
  await db.end(); process.exit(0);
}

const file = join(homedir(), `backup-testes-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(file, JSON.stringify({ users, profiles, brokers, signups }, null, 2));
console.log(`\nBackup salvo em: ${file}`);

try {
  await db.query("begin");
  const del = async (label, sql, p) => console.log(`✓ ${label}: ${(await db.query(sql, p)).rowCount}`);
  if (bids.length) await del("brokers", `delete from brokers where id::text = any($1::text[])`, [bids]);
  if (signups.length) await del("broker_signups", `delete from broker_signups where id::text = any($1::text[])`, [signups.map((s) => String(s.id))]);
  if (uids.length) {
    await del("session", `delete from session where "${sesUser}"::text = any($1::text[])`, [uids.map(String)]);
    await del("account", `delete from account where "${accUser}"::text = any($1::text[])`, [uids.map(String)]);
  }
  if (pids.length) await del("profiles", `delete from profiles where id::text = any($1::text[])`, [pids]);
  if (uids.length) await del("user", `delete from "user" where id::text = any($1::text[])`, [uids.map(String)]);
  await db.query("commit");
  console.log("\nConcluído.");
} catch (e) {
  await db.query("rollback");
  console.log("\n!! Erro. Nada foi apagado (rollback). Mande este print:");
  console.log(e.message);
}
await db.end();