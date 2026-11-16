// Carrega dados de DEMONSTRAÇÃO (15 corretores fictícios, campanha, prêmios, vendas, pedidos).
// Uso: npm run db:seed                       -> só os dados de exemplo
//      npm run db:seed -- email@corretor.com -> também dá histórico de exemplo a esse corretor (já criado com user:create)
// Recusa rodar se já existir campanha ou prêmio, para não misturar com dados reais.
import { randomUUID } from "node:crypto";
import pg from "pg";

if (!process.env.DATABASE_URL) { console.error("DATABASE_URL não encontrada. Crie o arquivo .env.local."); process.exit(1); }
const forEmail = process.argv[2]?.trim().toLowerCase();

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const today = new Date();

const names = ["Bruno Lino","Lamarck Meira","Fernando José","Longinus Graambhel","Carla Nogueira","Rafael Pontes","Juliana Teixeira","Marcos Vidal","Patrícia Duarte","André Furtado","Larissa Cavalcante","Tiago Benevides","Renata Sampaio","Diego Albuquerque","Aline Moura"];
const salesN =  [0,12,6,11,3,1,5,2,8,0,4,1,9,2,7];
const points =  [0,10,6,10,3,1,5,2,8,0,4,1,9,2,7];
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".");

async function giveHistory(brokerId, nSales, nPoints, campaignId, tag) {
  for (let k = 0; k < nSales; k++) {
    const day = addDays(today, -(20 + k * 35)); // dentro dos últimos 18 meses
    await db.query(
      `insert into sales (broker_id, external_id, property, buyer, sale_date, amount_cents, source) values ($1,$2,$3,$4,$5,$6,'manual')`,
      [brokerId, `demo-${tag}-${k}`, `Unidade ${100 + k * 101} — Lavie Área Dourada`, `Comprador ${k + 1}`, day, (1_200_000 + k * 150_000) * 100],
    );
  }
  for (let k = 0; k < nPoints; k++) {
    const day = addDays(today, -(10 + k * 7));
    await db.query(
      `insert into point_ledger (broker_id, campaign_id, kind, points, reason, expires_on, created_at) values ($1,$2,'ganho',1,$3,$4,$5)`,
      [brokerId, campaignId, `Venda — Unidade ${100 + k * 101} (Lavie Área Dourada)`, addDays(day, 365), day],
    );
  }
  for (let k = 0; k < 20 + nSales * 3; k++) {
    await db.query(`insert into crm_attendances (broker_id, external_id, occurred_on) values ($1,$2,$3)`, [brokerId, `demo-${tag}-att-${k}`, addDays(today, -k)]);
  }
}

try {
  await db.query("begin");
  const existing = await db.query(`select (select count(*) from campaigns) + (select count(*) from rewards) as n`);
  if (Number(existing.rows[0].n) > 0 && !forEmail) {
    console.error("✗ Já existem campanha/prêmios no banco. Não vou misturar dados de demonstração. (Para dar histórico a um corretor, passe o e-mail dele.)");
    await db.query("rollback"); process.exit(1);
  }

  let campaignId;
  if (Number(existing.rows[0].n) === 0) {
    campaignId = (await db.query(
      `insert into campaigns (name, starts_on, ends_on, goal_points) values ('Acelera LAVIE: Experiência Premium', '2026-10-09', '2027-04-30', 10) returning id`)).rows[0].id;
    const rewards = [
      ["R$ 2.000 em Tráfego Pago", "Crédito para anúncios do corretor.", 2, 1, false],
      ["Óculos RayBan Meta", "Óculos inteligentes RayBan Meta.", 4, 1, false],
      ["MacBook Neo", "Notebook Apple.", 6, 2, false],
      ["iPhone 18 Pro Max", "Smartphone Apple.", 8, 3, false],
      ["Viagem para Cancún com Acompanhante", "Prêmio principal da campanha.", 10, 3, true],
    ];
    const ids = [];
    for (const [n, d, c, l, f] of rewards) {
      ids.push((await db.query(`insert into rewards (campaign_id, name, description, points_cost, min_level_id, featured) values ($1,$2,$3,$4,$5,$6) returning id`, [campaignId, n, d, c, l, f])).rows[0].id);
    }

    // 15 corretores fictícios (sem login)
    const bIds = [];
    for (let i = 0; i < names.length; i++) {
      const id = (await db.query(
        `insert into brokers (full_name, email, phone, creci, active) values ($1,$2,$3,$4,$5) returning id`,
        [names[i], `${slug(names[i])}@exemplo.com`, `(85) 9${8000 + i * 137}-${1000 + i * 391}`, `CE-${20000 + i * 113}`, i !== 9],
      )).rows[0].id;
      bIds.push(id);
      await giveHistory(id, salesN[i], points[i], campaignId, `b${i}`);
    }
    // pedidos: aberto, em contato, concluído (desconta) e cancelado
    const mk = async (bi, ri, status) => {
      const rid = (await db.query(`insert into redemption_requests (broker_id, reward_id, points_cost) values ($1,$2,$3) returning id`, [bIds[bi], ids[ri], rewards[ri][2]])).rows[0].id;
      if (status !== "novo") await db.query(`update redemption_requests set status = $2 where id = $1`, [rid, status]);
    };
    await mk(1, 1, "novo"); await mk(3, 0, "em_contato"); await mk(2, 0, "concluido"); await mk(8, 2, "cancelado");
    console.log("✓ Dados de demonstração criados (15 corretores, campanha, 5 prêmios, vendas e pedidos).");
  } else {
    campaignId = (await db.query(`select id from campaigns order by starts_on desc limit 1`)).rows[0].id;
  }

  if (forEmail) {
    const b = (await db.query(`select id from brokers where email = $1`, [forEmail])).rows[0];
    if (!b) { console.error(`✗ Não achei corretor com o e-mail ${forEmail}. Crie antes com user:create.`); await db.query("rollback"); process.exit(1); }
    const has = (await db.query(`select count(*)::int n from sales where broker_id = $1`, [b.id])).rows[0].n;
    if (has > 0) { console.log(`• ${forEmail} já tem vendas, não vou duplicar.`); }
    else { await giveHistory(b.id, 3, 3, campaignId, `u${randomUUID().slice(0, 6)}`); console.log(`✓ Histórico de exemplo dado a ${forEmail}: 3 vendas e 3 pontos.`); }
  }
  await db.query("commit");
} catch (e) {
  await db.query("rollback").catch(() => {});
  console.error("✗ Erro:", e.message); process.exit(1);
} finally { await db.end(); }
