"use server";

import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { fetchContracts, fetchCreditor, type SiengeContract, type SiengeCreditor } from "@/lib/sienge";

export type SyncState = {
  ok: boolean; error?: string;
  contracts?: number; withBroker?: number; withoutBroker?: number;
  brokersNew?: number; brokersUpdated?: number; salesSaved?: number; cancelled?: number; at?: string;
};

const WINDOW_MONTHS = 18;

function mainBroker(c: SiengeContract) {
  const b = c.brokers ?? [];
  return b.find((x) => x.main) ?? b[0];
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function syncSienge(_prev: SyncState, _data: FormData): Promise<SyncState> {
  const user = await requireAdmin();
  try {
    const since = new Date(); since.setMonth(since.getMonth() - WINDOW_MONTHS);
    const sinceStr = since.toISOString().slice(0, 10);

    const contracts = await fetchContracts(sinceStr);
    const withB = contracts.filter((c) => mainBroker(c));
    const ids = [...new Set(withB.map((c) => mainBroker(c)!.id))];

    // Nome de cada corretor (4 consultas por vez)
    const creditors = new Map<number, SiengeCreditor>();
    for (let i = 0; i < ids.length; i += 4) {
      await Promise.all(ids.slice(i, i + 4).map(async (id) => { creditors.set(id, await fetchCreditor(id)); }));
    }

    const db = await pool.connect();
    let brokersNew = 0, brokersUpdated = 0, salesSaved = 0, cancelled = 0;
    try {
      await db.query("begin");
      const brokerUuid = new Map<number, string>();
      for (const id of ids) {
        const cr = creditors.get(id)!;
        const name = (cr.name || cr.tradeName || `Corretor Sienge ${id}`).trim();
        const r = await db.query(
          `insert into brokers (full_name, email, sienge_id) values ($1, $2, $3)
           on conflict (sienge_id) do update set full_name = excluded.full_name
           returning id, (xmax = 0) as inserted`,
          [name, `sienge-${id}@sem-email.local`, String(id)],
        );
        brokerUuid.set(id, r.rows[0].id);
        if (r.rows[0].inserted) brokersNew++; else brokersUpdated++;
      }
      for (const c of withB) {
        const bid = brokerUuid.get(mainBroker(c)!.id)!;
        const unit = c.salesContractUnits?.find((u) => u.main)?.name ?? c.salesContractUnits?.[0]?.name;
        const property = [c.enterpriseName, unit].filter(Boolean).join(" · ") || `Contrato ${c.number}`;
        const buyer = c.salesContractCustomers?.find((x) => x.main)?.name ?? c.salesContractCustomers?.[0]?.name ?? null;
        const status = /cancel/i.test(c.situation) ? "cancelada" : "valida";
        if (status === "cancelada") cancelled++;
        const cents = Math.round((c.totalSellingValue ?? c.value ?? 0) * 100);
        await db.query(
          `insert into sales (broker_id, external_id, source, property, buyer, sale_date, amount_cents, status)
           values ($1,$2,'sienge',$3,$4,$5,$6,$7)
           on conflict (source, external_id) do update set
             broker_id = excluded.broker_id, property = excluded.property, buyer = excluded.buyer,
             sale_date = excluded.sale_date, amount_cents = excluded.amount_cents, status = excluded.status`,
          [bid, String(c.id), property, buyer, c.contractDate, Math.max(cents, 0), status],
        );
        salesSaved++;
      }
      await db.query(
        `insert into audit_log (actor_id, action, entity, entity_id, detail) values ($1,'sienge_sincronizado','sienge',null,$2)`,
        [user.id, JSON.stringify({ contracts: contracts.length, brokersNew, brokersUpdated, salesSaved })],
      );
      await db.query("commit");
    } catch (e) {
      await db.query("rollback").catch(() => {});
      throw e;
    } finally {
      db.release();
    }
    revalidatePath("/admin", "layout");
    return {
      ok: true, contracts: contracts.length, withBroker: withB.length, withoutBroker: contracts.length - withB.length,
      brokersNew, brokersUpdated, salesSaved, cancelled, at: new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" }),
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao sincronizar com o Sienge." };
  }
}
