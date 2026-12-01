"use client";
import { useState } from "react";
import type { Development } from "@/lib/conexao";
import { DemoNote } from "./admin-header";

export function EmpreendimentosAdmin({ initial }: { initial: Development[] }) {
  const [items, setItems] = useState(initial);
  const [sent, setSent] = useState<Record<string, string>>({});

  return (
    <>
      <DemoNote />
      <div className="space-y-4">
        {items.map((d) => (
          <section key={d.id} className="card p-5">
            <div className="mb-4 flex flex-wrap items-end gap-4">
              <div className="min-w-[200px] flex-1">
                <h2 className="text-sm font-bold uppercase tracking-wider">{d.name}</h2>
                <p className="text-xs text-muted">{d.address} · {d.district}</p>
              </div>
              <div>
                <label className="label">Tabela vigente</label>
                <input className="input w-40" value={d.priceSheet}
                  onChange={(e) => setItems(items.map((x) => x.id === d.id ? { ...x, priceSheet: e.target.value } : x))} />
              </div>
            </div>
            <div className="divide-y divide-line">
              {d.files.map((f) => {
                const k = `${d.id}-${f.label}`;
                return (
                  <div key={k} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                    <span className="w-56 font-semibold">{f.label}</span>
                    <span className="flex-1 text-xs text-muted">{sent[k] ?? "Nenhum arquivo enviado"}</span>
                    <label className="btn-ghost cursor-pointer text-xs">
                      Enviar arquivo (PDF)
                      <input type="file" accept="application/pdf,image/*" className="hidden"
                        onChange={(e) => e.target.files?.[0] && setSent({ ...sent, [k]: e.target.files[0].name })} />
                    </label>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}