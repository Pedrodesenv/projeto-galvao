"use client";
import { useState } from "react";
import { formatDate, nf } from "@/lib/conexao";
import { DemoNote, Section } from "./admin-header";

type Sale = { id: string; date: string; broker: string; partner?: string; dev: string; unit: string; value: number; points: number; status: "pendente" | "creditado" | "distrato" };
const REAL_PER_POINT = 500;

export function VendasAdmin({ brokers, developments }: { brokers: string[]; developments: string[] }) {
  const [sales, setSales] = useState<Sale[]>([
    { id: "v1", date: "2027-03-30", broker: brokers[6] ?? brokers[0], dev: developments[2], unit: "801", value: 2800000, points: 5600, status: "pendente" },
    { id: "v2", date: "2027-03-05", broker: brokers[6] ?? brokers[0], dev: developments[0], unit: "1202", value: 2100000, points: 4200, status: "creditado" },
  ]);
  const [f, setF] = useState({ broker: brokers[0], partner: "", dev: developments[0], unit: "", value: 0 });

  const points = Math.floor(f.value / REAL_PER_POINT) / (f.partner ? 2 : 1);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    setSales([{ id: `v-${Date.now()}`, date: new Date().toISOString().slice(0, 10), broker: f.broker, partner: f.partner || undefined,
      dev: f.dev, unit: f.unit, value: f.value, points, status: "pendente" }, ...sales]);
    setF({ ...f, unit: "", value: 0, partner: "" });
  };
  const set = (id: string, status: Sale["status"]) => setSales(sales.map((s) => (s.id === id ? { ...s, status } : s)));

  return (
    <>
      <DemoNote />
      <Section title="Lançar venda" className="mb-4"><form onSubmit={add} className="grid gap-4 md:grid-cols-3">
        <div><label className="label">Corretor</label>
          <select className="input" value={f.broker} onChange={(e) => setF({ ...f, broker: e.target.value })}>{brokers.map((b) => <option key={b}>{b}</option>)}</select></div>
        <div><label className="label">Parceiro (divide 50%)</label>
          <select className="input" value={f.partner} onChange={(e) => setF({ ...f, partner: e.target.value })}>
            <option value="">Sem parceria</option>{brokers.filter((b) => b !== f.broker).map((b) => <option key={b}>{b}</option>)}</select></div>
        <div><label className="label">Empreendimento</label>
          <select className="input" value={f.dev} onChange={(e) => setF({ ...f, dev: e.target.value })}>{developments.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div><label className="label">Unidade</label><input required className="input" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} /></div>
        <div><label className="label">Valor da venda (R$)</label>
          <input type="number" min={0} required className="input" value={f.value || ""} onChange={(e) => setF({ ...f, value: Number(e.target.value) })} /></div>
        <div className="flex items-end justify-between gap-3">
          <div className="text-sm"><span className="label block">Pontos por corretor</span><b className="font-semibold">{nf(points)}</b></div>
          <button className="btn">Lançar venda</button>
        </div>
      </form></Section>

      <Section title="Vendas lançadas"><div className="overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="th">Data</th><th className="th">Corretor</th><th className="th">Empreendimento</th><th className="th text-right">Valor</th><th className="th text-right">Pontos</th><th className="th">Status</th><th className="th" /></tr></thead>
          <tbody className="divide-y divide-line">
            {sales.map((s) => (
              <tr key={s.id}>
                <td className="td text-muted">{formatDate(s.date)}</td>
                <td className="td font-semibold">{s.broker}{s.partner && <span className="block text-[11px] text-muted">com {s.partner}</span>}</td>
                <td className="td">{s.dev} · {s.unit}</td>
                <td className="td text-right">{s.value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}</td>
                <td className="td text-right">{nf(s.points)}</td>
                <td className="td capitalize">{s.status}</td>
                <td className="td space-x-3 text-right text-xs">
                  {s.status === "pendente" && <button className="underline" onClick={() => set(s.id, "creditado")}>Liberar pontos</button>}
                  {s.status !== "distrato" && <button className="underline" onClick={() => set(s.id, "distrato")}>Distrato</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="mt-3 border-t border-line pt-3 text-xs text-muted">R$ 500 em vendas efetivadas = 1 ponto. Os pontos ficam pendentes até a liberação da comissão. Distrato antes de 10% pago não pontua.</p>
      </Section>
    </>
  );
}