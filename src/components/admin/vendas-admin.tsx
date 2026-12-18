"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ADMIN_SALES, fmt, money, num, type SaleStatus } from "@/lib/admin-demo";
import { AHead, ATable, DemoLine, Tag, useToast } from "./ui";

type Sale = { id: string; date: string; who: string[]; emp: string; vgv: number; status: SaleStatus };
const STATUS_LABEL: Record<SaleStatus, string> = { pend: "Pendente", cred: "Creditado", est: "Estornado" };
const STATUS_TONE = { pend: "pend", cred: "ok", est: "bad" } as const;

export function VendasAdmin({ brokers, developments }: { brokers: string[]; developments: string[] }) {
  const params = useSearchParams();
  const { say, node } = useToast();
  const [sales, setSales] = useState<Sale[]>(ADMIN_SALES.map((s) => ({ ...s, who: [...s.who] })));
  const [form, setForm] = useState<"" | "venda" | "ajuste">(params.get("novo") === "venda" ? "venda" : "");
  const first = brokers[0] ?? "";
  const [v, setV] = useState({ emp: developments[0] ?? "", unid: "", data: "", vgv: "", cor1: first, cor2: brokers[1] ?? first, split: false });
  const [a, setA] = useState({ cor: first, pts: "", mot: "" });

  const vgvN = num(v.vgv);
  const total = Math.floor(vgvN / 500);
  const each = Math.floor(total / (v.split ? 2 : 1));
  const invalid = total <= 0 || !v.unid || (v.split && v.cor1 === v.cor2) || !v.cor1;
  const ajInvalid = !num(a.pts) || a.mot.trim().length < 5;

  const saveVenda = () => {
    if (invalid) return;
    const who = v.split ? [v.cor1, v.cor2] : [v.cor1];
    setSales([{ id: `n${Date.now()}`, date: v.data || new Date().toLocaleDateString("pt-BR"), who, emp: `${v.emp} · ${v.unid}`, vgv: vgvN, status: "pend" }, ...sales]);
    setForm(""); setV({ ...v, vgv: "", unid: "", data: "", split: false });
    say("Venda lançada. Pontos pendentes até a liberação da comissão.");
  };
  const upd = (id: string, status: SaleStatus, msg: string) => { setSales(sales.map((x) => (x.id === id ? { ...x, status } : x))); say(msg); };

  return (
    <>
      <AHead eyebrow="Vendas e pontos" title="Lançamentos de pontos"
        sub="A cada R$ 500 em vendas efetivadas, 1 ponto. Os pontos entram como pendentes e são liberados junto com a comissão."
        action={<>
          <button className="a-btn" type="button" onClick={() => setForm("venda")}>Lançar venda</button>
          <button className="a-btn2" type="button" onClick={() => setForm("ajuste")}>Ajuste manual</button>
        </>} />

      {form === "venda" && (
        <section className="a-form">
          <h2 className="text-[17px] font-semibold">Lançar venda efetivada</h2>
          <div className="a-fgrid">
            <label className="a-lbl">Empreendimento
              <select className="a-field" value={v.emp} onChange={(e) => setV({ ...v, emp: e.target.value })}>{developments.map((d) => <option key={d}>{d}</option>)}</select></label>
            <label className="a-lbl">Unidade<input className="a-field" placeholder="Ex.: 1202" value={v.unid} onChange={(e) => setV({ ...v, unid: e.target.value })} /></label>
            <label className="a-lbl">Data do contrato<input className="a-field" placeholder="dd/mm/aaaa" value={v.data} onChange={(e) => setV({ ...v, data: e.target.value })} /></label>
            <label className="a-lbl">Valor da venda (R$)<input className="a-field" inputMode="numeric" placeholder="2.000.000" value={v.vgv} onChange={(e) => setV({ ...v, vgv: e.target.value })} /></label>
          </div>
          <div className="a-fgrid">
            <label className="a-lbl">Corretor responsável
              <select className="a-field" value={v.cor1} onChange={(e) => setV({ ...v, cor1: e.target.value })}>{brokers.map((b) => <option key={b}>{b}</option>)}</select></label>
            {v.split && <label className="a-lbl">Corretor em parceria
              <select className="a-field" value={v.cor2} onChange={(e) => setV({ ...v, cor2: e.target.value })}>{brokers.map((b) => <option key={b}>{b}</option>)}</select></label>}
          </div>
          <label className="a-check"><input type="checkbox" checked={v.split} onChange={(e) => setV({ ...v, split: e.target.checked })} />Venda em parceria (pontos divididos em partes iguais)</label>
          <div className="flex flex-wrap items-center gap-6 bg-bg px-[18px] py-4">
            <div><div className="a-eyebrow">Pontos da venda</div><div className="font-display text-[30px] font-light text-brand">{fmt(total)} pts</div></div>
            <div><div className="a-eyebrow">Por corretor</div><div className="font-display text-[30px] font-light">{fmt(each)} pts</div></div>
            <div className="flex-[1_1_260px] text-[13px] leading-normal text-ink/80">Entram como <strong>pendentes</strong>. Se o corretor ainda for Parceiro GA, ele é promovido a <strong>Parceiro Haus</strong> automaticamente.</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="a-btn" type="button" onClick={saveVenda} disabled={invalid}>Salvar lançamento</button>
            <button className="a-btn2" type="button" onClick={() => setForm("")}>Cancelar</button>
          </div>
        </section>
      )}

      {form === "ajuste" && (
        <section className="a-form">
          <h2 className="text-[17px] font-semibold">Ajuste manual de pontos</h2>
          <div className="a-fgrid">
            <label className="a-lbl">Corretor
              <select className="a-field" value={a.cor} onChange={(e) => setA({ ...a, cor: e.target.value })}>{brokers.map((b) => <option key={b}>{b}</option>)}</select></label>
            <label className="a-lbl">Pontos (use − para débito)<input className="a-field" placeholder="Ex.: 500 ou -500" value={a.pts} onChange={(e) => setA({ ...a, pts: e.target.value })} /></label>
          </div>
          <label className="a-lbl">Motivo (obrigatório, fica registrado no histórico)
            <textarea className="a-field" placeholder="Ex.: correção da divisão da venda em parceria da unidade 503" value={a.mot} onChange={(e) => setA({ ...a, mot: e.target.value })} /></label>
          <div className="flex flex-wrap gap-2">
            <button className="a-btn" type="button" disabled={ajInvalid} onClick={() => { setForm(""); setA({ ...a, pts: "", mot: "" }); say("Ajuste registrado no histórico."); }}>Registrar ajuste</button>
            <button className="a-btn2" type="button" onClick={() => setForm("")}>Cancelar</button>
          </div>
        </section>
      )}

      <ATable minWidth={1000} head={["Data", "Corretor(es)", "Empreendimento", "Valor", "Pontos", "Status", "Ações"]}>
        {sales.map((s) => {
          const pts = Math.floor(s.vgv / 500);
          return (
            <tr key={s.id}>
              <td className="text-[13px]">{s.date}</td>
              <td className="font-semibold">{s.who.join(" + ")}</td>
              <td className="text-[13px]">{s.emp}</td>
              <td className="text-[13px]">{money(s.vgv)}</td>
              <td className="font-bold">{s.who.length > 1 ? `${fmt(Math.floor(pts / s.who.length))} cada` : fmt(pts)}</td>
              <td><Tag tone={STATUS_TONE[s.status]}>{STATUS_LABEL[s.status]}</Tag></td>
              <td><div className="flex flex-wrap gap-1.5">
                {s.status === "pend" && <button className="a-btn a-sm" type="button" onClick={() => upd(s.id, "cred", "Pontos creditados no saldo. O corretor vê no extrato.")}>Liberar pontos</button>}
                {s.status !== "est" && <button className="a-btn2 a-sm" type="button" onClick={() => upd(s.id, "est", "Lançamento estornado. Os pontos saem do saldo do corretor.")}>Estornar</button>}
              </div></td>
            </tr>
          );
        })}
      </ATable>
      <p className="m-0 text-xs text-muted">Valores de venda ficam visíveis apenas no painel. No portal, o corretor vê só os próprios pontos, e o ranking mostra só a colocação.</p>
      <DemoLine />
      {node}
    </>
  );
}
