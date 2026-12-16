// SOMENTE LEITURA: não altera nada no banco.
// Uso: node --env-file=.env.local scripts/conferir-sienge.mjs
import pg from "pg";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const q = async (sql, params = []) => (await db.query(sql, params)).rows;

console.log("\n=== Colunas da tabela brokers ===");
console.log((await q(`select column_name from information_schema.columns
  where table_schema = 'public' and table_name = 'brokers' order by ordinal_position`))
  .map((r) => r.column_name).join(", "));

console.log("\n=== Tabelas do banco e quantidade de linhas ===");
const tables = await q(`select table_name from information_schema.tables
  where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name`);
const counts = [];
for (const { table_name } of tables) {
  const [{ n }] = await q(`select count(*)::int as n from "${table_name}"`);
  counts.push({ tabela: table_name, linhas: n });
}
console.table(counts);

console.log("\n=== Tabelas que dependem de brokers (chaves estrangeiras) ===");
console.table(await q(`
  select tc.table_name as tabela, kcu.column_name as coluna, rc.delete_rule as ao_apagar
  from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu on kcu.constraint_name = tc.constraint_name
  join information_schema.constraint_column_usage ccu on ccu.constraint_name = tc.constraint_name
  join information_schema.referential_constraints rc on rc.constraint_name = tc.constraint_name
  where tc.constraint_type = 'FOREIGN KEY' and ccu.table_name = 'brokers'`));

// Lê nome e e-mail qualquer que seja o nome da coluna.
const base = `
  select
    coalesce(j->>'full_name', j->>'name', j->>'nome', j->>'id') as nome,
    coalesce(j->>'email', '') as email,
    exists (select 1 from broker_signups s
            where lower(s.email) = lower(coalesce(j->>'email', ''))) as primeiro_acesso
  from (select to_jsonb(b) as j from brokers b) t`;

console.log("\n=== Resumo ===");
console.table(await q(`
  select count(*)::int as total,
    count(*) filter (where primeiro_acesso)::int as primeiro_acesso,
    count(*) filter (where not primeiro_acesso)::int as nao_primeiro_acesso,
    count(*) filter (where email ilike '%@sem-email.local')::int as email_sienge
  from (${base}) x`));

console.log("\n=== FICAM (vieram do Primeiro acesso) ===");
console.table(await q(`select nome, email from (${base}) x where primeiro_acesso order by nome`));

console.log("\n=== SAIRIAM (não vieram do Primeiro acesso) ===");
console.table(await q(`select nome, email from (${base}) x where not primeiro_acesso order by nome`));

await db.end();