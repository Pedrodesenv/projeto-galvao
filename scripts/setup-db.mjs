// Prepara o banco: gera o BETTER_AUTH_SECRET (se vazio) e cria as tabelas que ainda não existem.
// Pode rodar quantas vezes quiser: não apaga nada e pula o que já existe.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = join(root, ".env.local");

if (existsSync(envPath)) {
  let env = readFileSync(envPath, "utf8");
  if (/^BETTER_AUTH_SECRET=\s*$/m.test(env)) {
    env = env.replace(/^BETTER_AUTH_SECRET=\s*$/m, `BETTER_AUTH_SECRET=${randomBytes(32).toString("base64")}`);
    writeFileSync(envPath, env);
    console.log("✓ BETTER_AUTH_SECRET gerado no .env.local");
  }
}

if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes("usuario:senha@host")) {
  console.error("✗ DATABASE_URL não está preenchida no .env.local. Cole a connection string do Neon e rode de novo.");
  process.exit(1);
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await db.connect();
} catch (e) {
  console.error("✗ Não consegui conectar ao banco:", e.message);
  if (/channel_binding/i.test(process.env.DATABASE_URL)) console.error("  Dica: apague '&channel_binding=require' do final da DATABASE_URL.");
  process.exit(1);
}

const exists = async (t) => (await db.query("select to_regclass($1) as r", [`public."${t}"`])).rows[0].r !== null;

try {
  const steps = [
    ["schema.sql", "brokers"],
    ["002_auth.sql", "user"],
    ["003_attendances.sql", "crm_attendances"],
  ];
  for (const [file, table] of steps) {
    if (await exists(table)) {
      console.log(`• ${file}: já aplicado, pulando`);
    } else {
      await db.query(readFileSync(join(root, "db", file), "utf8"));
      console.log(`✓ ${file} aplicado`);
    }
  }
await db.query(readFileSync(join(root, "db", "005_senha_provisoria.sql"), "utf8"));
    console.log("✓ 005_senha_provisoria.sql aplicado");

await db.query(readFileSync(join(root, "db", "006_cadastros.sql"), "utf8"));
    console.log("✓ 006_cadastros.sql aplicado");
await db.query(readFileSync(join(root, "db", "007_categoria.sql"), "utf8"));
    console.log("✓ 007_categoria.sql aplicado");
await db.query(readFileSync(join(root, "db", "008_marketing.sql"), "utf8"));
    console.log("✓ 008_marketing.sql aplicado");

  const { rows } = await db.query(`select (select count(*) from levels) as niveis, (select count(*) from "user") as usuarios`);
  console.log(`Banco pronto. Níveis: ${rows[0].niveis}, usuários: ${rows[0].usuarios}.`);
} catch (e) {
  console.error("✗ Erro ao aplicar o SQL:", e.message);
  process.exit(1);
} finally {
  await db.end();
}
