// Remove os corretores de DEMONSTRAÇÃO (sem login e sem ligação com o Sienge) e tudo que é deles.
// Mantém: corretores do Sienge, corretores com login, campanhas e catálogo de prêmios.
//   node --env-file=.env.local scripts/limpar-demo.mjs           -> só mostra o que seria apagado
//   node --env-file=.env.local scripts/limpar-demo.mjs --apagar  -> apaga de verdade
import pg from "pg";
const apagar = process.argv.includes("--apagar");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

const demo = (await db.query(`select id, full_name from brokers where sienge_id is null and profile_id is null order by full_name`)).rows;
const outros = (await db.query(`select full_name, email from brokers where sienge_id is null and profile_id is not null order by full_name`)).rows;
const ids = demo.map((b) => b.id);
const cnt = async (t) => Number((await db.query(`select count(*) from ${t} where broker_id = any($1)`, [ids])).rows[0].count);

console.log(`Corretores de demonstração: ${demo.length}`);
for (const b of demo) console.log("  -", b.full_name);
console.log("Vendas:", await cnt("sales"), "| Pontos (extrato):", await cnt("point_ledger"), "| Pedidos de troca:", await cnt("redemption_requests"), "| Atendimentos:", await cnt("crm_attendances"));
if (outros.length) {
  console.log(`\nCorretores com login que NÃO são do Sienge (ficam; desative no painel se forem de teste): ${outros.length}`);
  for (const b of outros) console.log("  -", b.full_name, `<${b.email}>`);
}
if (!apagar) { console.log("\n(Nada foi apagado. Para apagar, rode de novo com --apagar)"); await db.end(); process.exit(0); }
if (!ids.length) { console.log("\nNada para apagar."); await db.end(); process.exit(0); }

try {
  await db.query("begin");
  await db.query(`delete from point_ledger where broker_id = any($1)`, [ids]);
  await db.query(`delete from redemption_requests where broker_id = any($1)`, [ids]);
  await db.query(`delete from crm_attendances where broker_id = any($1)`, [ids]);
  await db.query(`delete from sales where broker_id = any($1)`, [ids]);
  await db.query(`delete from brokers where id = any($1)`, [ids]);
  await db.query("commit");
  console.log(`\n✓ Apagado: ${ids.length} corretores de demonstração e os dados deles.`);
} catch (e) {
  await db.query("rollback");
  console.error("✗ Nada foi apagado (erro):", e.message);
}
await db.end();
