// Tira "LAVIE" (marca de outra empresa, usada como exemplo) do banco:
//  - apaga a campanha de exemplo "Acelera LAVIE..." (prêmios ficam, só perdem o vínculo com ela)
//  - troca "LAVIE" por "Galvão Amorim" nos benefícios dos níveis
// Pode rodar mais de uma vez.
import pg from "pg";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  await db.query("begin");
  const c = await db.query(`delete from campaigns where name ilike '%lavie%' and not exists (select 1 from point_ledger l where l.campaign_id = campaigns.id)`);
  const l = await db.query(`update levels set benefits = (select coalesce(array_agg(replace(replace(b, 'LAVIE', 'Galvão Amorim'), 'Lavie', 'Galvão Amorim')), '{}') from unnest(benefits) b) where array_to_string(benefits, '|') ilike '%lavie%'`);
  await db.query("commit");
  console.log(`✓ Campanhas removidas: ${c.rowCount} | Níveis atualizados: ${l.rowCount}`);
} catch (e) { await db.query("rollback"); console.error("✗ Nada foi alterado:", e.message); }
await db.end();
