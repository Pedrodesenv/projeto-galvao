"use client";

import { useMemo, useState } from "react";
import { formatDate } from "@/lib/conexao";
import { usePortal } from "@/components/portal-state";

type Row = { pos: number; name: string; me: boolean; move: number; initials: string };

const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const PODIUM = ["bg-brand", "bg-[#d9d4ca]", "bg-[#eadbd2]"];

export function RankingView({ rows, updated, myName }: { rows: Row[]; updated: string; myName: string }) {
  const { haus } = usePortal();
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);

  // Parceiro GA ainda não pontua: o corretor sai do ranking (na demonstração, o lugar é de outro nome).
  const list = useMemo(
    () => rows.map((r) => (!haus && r.name === myName ? { ...r, name: "Felipe Araújo", me: false, initials: "FA" } : r)),
    [rows, haus, myName],
  );
  const me = list.find((r) => r.me);
  const term = norm(q.trim());

  let shown: (Row & { gap?: boolean })[];
  if (term) shown = list.filter((r) => norm(r.name).includes(term));
  else if (all) shown = list;
  else {
    shown = list.slice(0, 10);
    if (me && me.pos > 10) shown = [...shown, { ...me, gap: true }];
  }

  return (
    <>
      <section className="mb-6 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[62ch]">
          <h1 className="h-page mb-2.5">Ranking do ciclo</h1>
          <p className="text-[15px] font-light leading-relaxed text-muted">Classificação dos corretores parceiros no ciclo 2026/2027. Pontos e valores de venda não são exibidos.</p>
        </div>
        <div className="card flex items-center gap-4 px-[22px] py-[18px]">
          <div className="figure text-[40px] leading-none text-brand">{haus && me ? `${me.pos}º` : "—"}</div>
          <div className="max-w-[220px] text-[13px] leading-snug">
            {haus ? "Sua colocação" : "Você entra no ranking a partir da sua primeira venda"}<br />
            <span className="text-muted">Atualizado em {formatDate(updated)}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <div className="relative min-w-[220px] max-w-[420px] flex-[1_1_260px]">
            <label htmlFor="rk-q" className="sr-only">Buscar corretor pelo nome</label>
            <svg viewBox="0 0 24 24" className="absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <input id="rk-q" type="search" className="input min-h-11 pl-10" placeholder="Buscar corretor pelo nome" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <span className="ml-auto text-[13px] text-muted">{term ? `${shown.length} ${shown.length === 1 ? "resultado" : "resultados"}` : `${list.length} corretores no ciclo`}</span>
        </div>

        {shown.map((r) => {
          const pod = r.pos <= 3 && !r.gap;
          const you = haus && r.me;
          return (
            <div key={`${r.pos}-${r.gap ? "g" : "n"}`}>
              {r.gap && <div aria-hidden className="border-t border-line px-5 py-1.5 text-sm tracking-[0.3em] text-muted">···</div>}
              <div className={`flex items-center gap-4 border-t border-line px-5 ${pod ? "py-[18px] bg-bg/60" : "py-3.5"} ${you ? "bg-brand-soft" : ""}`}>
                <div className={pod
                  ? `grid size-11 shrink-0 place-items-center rounded-full text-lg font-medium text-[#121211] ${PODIUM[r.pos - 1]}`
                  : "figure w-11 shrink-0 text-center text-xl"}>{r.pos}º</div>
                <div className={`grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${pod ? "border border-brand/40 bg-surface" : "bg-surface-2"}`}>{r.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className={pod ? "text-base font-bold" : "text-[15px] font-semibold"}>{r.name}</div>
                  {pod && <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand">Pódio do ciclo</div>}
                </div>
                {you && <span className="bg-ink px-2 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-bg">Você</span>}
                <div title={r.move > 0 ? `Subiu ${r.move}` : r.move < 0 ? `Desceu ${Math.abs(r.move)}` : "Manteve a posição"}
                  className={`relative w-14 text-right text-[13px] font-bold ${r.move > 0 ? "text-ok" : r.move < 0 ? "text-bad" : "text-muted"}`}>
                  <span aria-hidden>{r.move > 0 ? `▲ +${r.move}` : r.move < 0 ? `▼ −${Math.abs(r.move)}` : "—"}</span>
                  <span className="sr-only">{r.move > 0 ? `Subiu ${r.move} ${r.move === 1 ? "posição" : "posições"}` : r.move < 0 ? `Desceu ${Math.abs(r.move)} ${r.move === -1 ? "posição" : "posições"}` : "Manteve a posição"}</span>
                </div>
              </div>
            </div>
          );
        })}
        {shown.length === 0 && <div className="border-t border-line px-5 py-7 text-sm text-muted">Nenhum corretor encontrado com esse nome.</div>}
        {!term && (
          <div className="border-t border-line px-5 py-4">
            <button type="button" className="btn-ghost" onClick={() => setAll(!all)}>{all ? "Mostrar só o top 10" : `Ver ranking completo (${list.length} corretores)`}</button>
          </div>
        )}
      </section>
      <p className="mt-4 text-xs text-muted">▲ ▼ indicam quantas posições cada corretor subiu ou desceu desde a última atualização.</p>
    </>
  );
}
