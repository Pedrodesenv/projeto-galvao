"use client";
import { useState } from "react";
import { STAGES, formatDate, nf, type Redemption } from "@/lib/conexao";
import { DemoNote, Section } from "./admin-header";

type Row = Redemption & { broker: string };

export function ResgatesAdmin({ initial, broker }: { initial: Redemption[]; broker: string }) {
  const [rows, setRows] = useState<Row[]>([
    { id: "r2", code: "GA-0051", date: "2027-04-10", brand: "Rimowa", name: "Mala de bordo Essential Lite Cabin U", variant: "Cor prata", points: 4850, stage: 1, note: "Aguardando validação da publicação.", broker: "Rafael Medeiros" },
    ...initial.map((r) => ({ ...r, broker })),
  ]);
  const move = (id: string, stage: 1 | 2 | 3 | 4) =>
    setRows(rows.map((r) => (r.id === id ? { ...r, stage, deliveredAt: stage === 4 ? new Date().toISOString().slice(0, 10) : undefined } : r)));

  return (
    <>
      <DemoNote />
      <Section title="Pedidos de resgate"><div className="overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="th">Pedido</th><th className="th">Corretor</th><th className="th">Item</th><th className="th text-right">Pontos</th><th className="th">Etapa</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="td"><span className="font-semibold">{r.code}</span><span className="block text-[11px] text-muted">{formatDate(r.date)}</span></td>
                <td className="td">{r.broker}</td>
                <td className="td">{r.brand} · {r.name}<span className="block text-[11px] text-muted">{r.variant}</span></td>
                <td className="td text-right">{nf(r.points)}</td>
                <td className="td">
                  <select className="input w-40" value={r.stage} onChange={(e) => move(r.id, Number(e.target.value) as 1 | 2 | 3 | 4)}>
                    {STAGES.map((s, i) => <option key={s} value={i + 1}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="mt-3 border-t border-line pt-3 text-xs text-muted">Entrega em até 60 dias. O corretor deve publicar o prêmio marcando @galvaoamorim em até 5 dias após receber.</p>
      </Section>
    </>
  );
}