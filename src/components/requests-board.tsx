"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setRequestStatus } from "@/app/actions";
import { Pill } from "@/components/ui";
import { STATUS_LABEL, type RedemptionRequest, type RequestStatus } from "@/lib/types";

type Row = RedemptionRequest & { broker: string; reward: string };
const columns: RequestStatus[] = ["novo", "em_contato", "concluido", "cancelado"];
const tone = { novo: "brand", em_contato: "info", concluido: "ok", cancelado: "bad" } as const;
const next: Record<RequestStatus, RequestStatus[]> = {
  novo: ["em_contato", "cancelado"],
  em_contato: ["concluido", "cancelado"],
  concluido: [],
  cancelado: [],
};

export function RequestsBoard({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  const move = (id: string, status: RequestStatus) =>
    start(async () => {
      setError("");
      const res = await setRequestStatus(id, status);
      if (!res.ok) setError(res.error);
      router.refresh();
    });

  return (
    <>
      {error && <p role="alert" className="mb-4 rounded-lg border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad">{error}</p>}
      <div className={`grid gap-4 lg:grid-cols-4 ${pending ? "opacity-70" : ""}`}>
        {columns.map((c) => {
          const list = rows.filter((r) => r.status === c);
          return (
            <section key={c} className="card p-3">
              <header className="mb-3 flex items-center justify-between px-1">
                <Pill tone={tone[c]}>{STATUS_LABEL[c]}</Pill>
                <span className="text-xs text-muted">{list.length}</span>
              </header>
              <div className="space-y-2">
                {list.length === 0 && <p className="px-1 py-4 text-center text-xs text-muted">Vazio</p>}
                {list.map((r) => (
                  <article key={r.id} className="rounded-xl border border-line bg-surface-2 p-3">
                    <div className="text-sm font-semibold">{r.broker}</div>
                    <div className="text-xs text-muted">{r.reward}</div>
                    <div className="mt-1 text-xs font-bold text-brand">{r.pointsCost} pts</div>
                    {next[r.status].length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {next[r.status].map((s) => (
                          <button key={s} disabled={pending} onClick={() => move(r.id, s)} className="rounded-md border border-line px-2 py-1 text-[11px] font-semibold hover:border-brand hover:text-brand disabled:opacity-50">
                            {s === "cancelado" ? "Cancelar" : `→ ${STATUS_LABEL[s]}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
