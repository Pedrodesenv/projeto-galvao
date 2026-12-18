// Cria um usuário (login + perfil). Se o perfil for "corretor", cria também o cadastro em brokers.
// Corretores nascem com senha provisória: no primeiro acesso, são obrigados a trocá-la.
// Uso: node --env-file=.env.local scripts/create-user.mjs <email> "<Nome Completo>" <senha> <admin|comercial|marketing|corretor> [creci] [telefone] [cpf]
import { randomUUID } from "node:crypto";
import pg from "pg";
import { hashPassword } from "better-auth/crypto";

const [email, name, password, role, creci, phone, cpfArg] = process.argv.slice(2);
const cpf = (cpfArg ?? "").replace(/\D/g, "") || null;
if (!email || !name || !password || !["admin", "comercial", "marketing", "corretor"].includes(role)) {
  console.error('Uso: node --env-file=.env.local scripts/create-user.mjs <email> "<Nome>" <senha> <admin|comercial|marketing|corretor> [creci] [telefone] [cpf]');
  process.exit(1);
}
if (password.length < 8) { console.error("A senha precisa ter pelo menos 8 caracteres."); process.exit(1); }
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL não encontrada. Crie o arquivo .env.local."); process.exit(1); }

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  await db.query("begin");
  const id = randomUUID();
  const mail = email.trim().toLowerCase();
  const provisoria = role === "corretor";
  await db.query(`insert into "user"(id, name, email, "emailVerified") values ($1,$2,$3,true)`, [id, name, mail]);
  await db.query(
    `insert into "account"(id, "accountId", "providerId", "userId", password) values ($1,$2,'credential',$2,$3)`,
    [randomUUID(), id, await hashPassword(password)],
  );
  await db.query(`insert into profiles(id, role, full_name, must_change_password) values ($1,$2,$3,$4)`, [id, role, name, provisoria]);
  if (role === "corretor") {
    await db.query(`insert into brokers(profile_id, full_name, email, creci, phone, cpf) values ($1,$2,$3,$4,$5,$6)`, [id, name, mail, creci ?? null, phone ?? null, cpf]);
  }
  await db.query("commit");
  console.log(`Usuário criado: ${mail} (${role})${provisoria ? " · senha provisória: troca obrigatória no primeiro acesso" : ""}`);
} catch (e) {
  await db.query("rollback");
  console.error("Erro:", e.code === "23505" ? "já existe um usuário com esse e-mail." : e.message);
  process.exit(1);
} finally {
  await db.end();
}