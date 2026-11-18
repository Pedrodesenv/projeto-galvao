"use client";

import { useActionState } from "react";
import { syncSienge, type SyncState } from "@/app/sienge-actions";
import { FormError } from "@/components/form";

export function SiengeSync() {
  const [s, run, pending] = useActionState<SyncState, FormData>(syncSienge, { ok: false });
  return (
    <div className="space-y-4">
      <form action={run}>
        <button className="btn disabled:opacity-60" disabled={pending}>{pending ? "Lendo o Sienge… pode levar 1 ou 2 minutos" : "Sincronizar agora"}</button>
      </form>
      {!pending && s.error && <FormError message={s.error} />}
      {!pending && s.ok && (
        <div className="card p-5 text-sm">
          <div className="mb-3 font-semibold text-ok">Sincronizado às {s.at}</div>
          <ul className="space-y-1 text-muted">
            <li><b className="text-ink">{s.contracts}</b> contratos lidos nos últimos 18 meses</li>
            <li><b className="text-ink">{s.withBroker}</b> com corretor informado · <b className="text-ink">{s.withoutBroker}</b> sem corretor (ignorados)</li>
            <li><b className="text-ink">{s.brokersNew}</b> corretores novos · <b className="text-ink">{s.brokersUpdated}</b> já existiam</li>
            <li><b className="text-ink">{s.salesSaved}</b> vendas gravadas ({s.cancelled} canceladas)</li>
          </ul>
        </div>
      )}
    </div>
  );
}
