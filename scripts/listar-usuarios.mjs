// Lista os logins do sistema e os corretores cadastrados. Só leitura: não altera nada.
// Uso: node --env-file=.env.local scripts/listar-usuarios.mjs
import pg from "pg";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

const logins = await db.query(`
  select u.email, p.role as perfil, p.active as ativo, u."createdAt"::date as criado
    from "user" u left join profiles p on p.id = u.id
   order by u."createdAt"`);
console.log("\nLOGINS (" + logins.rows.length + ")");
console.table(logins.rows);

const corretores = await db.query(`
  select count(*)::int as total,
         count(profile_id)::int as com_login,
         (count(*) - count(profile_id))::int as sem_login
    from brokers`);
console.log("CORRETORES NA TABELA brokers");
console.table(corretores.rows);

await db.end();