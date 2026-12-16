// Aplica a migração 007 (categoria GA/Haus no cadastro do corretor). Pode rodar mais de uma vez.
// Uso: node --env-file=.env.local scripts/aplicar-007.mjs
import pg from "pg";
import { readFileSync } from "node:fs";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(readFileSync(new URL("../db/007_categoria.sql", import.meta.url), "utf8"));
const { rows } = await db.query(`select tier, count(*)::int as corretores from brokers group by tier order by tier`);
console.log("✓ 007_categoria aplicado");
console.table(rows);
await db.end();