"use client";

import { useMemo, useState, useTransition } from "react";
import { alterarCategoria } from "@/app/admin/parceiros/actions";
import type { Partner } from "@/lib/parceiros";
import { TIER_LABEL, type Tier } from "@/lib/tier-shared";
import { Section } from "./admin-header";

export function ParceirosAdmin({ initial, canEdit }: { initial: Partner[]; canEdit: boolean }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<Tier | "todos">("todos");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  const shown = useMemo(() => {
    let l = filter === "todos" ? items : items.filter((x) => x.tier === filter);
    const t = q.trim().toLowerCase();
    if (t) l = l.filter((x) => x.name.toLowerCase().includes(t) || x.email.toLowerCase().includes(t) || x.creci.toLowerCase().includes(t));
    return l;
  }, [items, filter, q]);

  function setTier(x: Partner, tier: Tier) {
    const msg = tier === "haus"
      ? `Promover ${x.name} a Parceiro Haus? Ele passa a ter acesso completo (resgates, eventos e comunicados exclusivos).`
      : `Voltar ${x.name} para Parceiro GA?`;
    if (!window.confirm(msg)) return;
    setError(null);
    setBusy(x.id);
    start(async () => {
      const r = await alterarCategoria(x.id, tier);
      if (r.ok) setItems((all) => all.map((i) => (i.id === x.id ? { ...i, tier, tierChangedAt: new Date().toISOString() } : i)));
      else setError(r.error ?? "Não foi possível alterar.");
      setBusy(null);
    });
  }

  return (
    <Section title="Corretores parceiros" className="mt-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([["todos", `Todos · ${items.length}`], ["ga", `Parceiro GA · ${items.filter((x) => x.tier === "ga").length}`],
          ["haus", `Parceiro Haus · ${items.filter((x) => x.tier === "haus").length}`]] as const).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`chip ${filter === k ? "chip-on" : ""}`}>{l}</button>
        ))}
        <input className="input ml-auto max-w-64" placeholder="Buscar por nome, e-mail ou CRECI" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-bad">{error}</p>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead><tr>
            <th className="th">Corretor</th><th className="th">CRECI</th><th className="th">Imobiliária</th>
            <th className="th">Categoria</th><th className="th">Acesso</th><th className="th" />
          </tr></thead>
          <tbody className="divide-y divide-line">
            {shown.map((x) => (
              <tr key={x.id}>
                <td className="td"><div className="font-semibold">{x.name}</div><div className="text-xs text-muted">{x.email}</div></td>
                <td className="td text-muted">{x.creci || "—"}</td>
                <td className="td text-muted">{x.agency || "—"}</td>
                <td className="td">
                  <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${x.tier === "haus" ? "bg-ink text-bg" : "border border-ink/40"}`}>
                    {TIER_LABEL[x.tier]}
                  </span>
                </td>
                <td className="td text-xs text-muted">
                  {!x.active ? "Desativado" : x.mustChangePassword ? "Aguardando troca de senha" : "Ativo"}
                </td>
                <td className="td whitespace-nowrap text-right text-xs">
                  {!canEdit ? (
                    <span className="text-muted">Só administrador altera</span>
                  ) : busy === x.id ? (
                    <span className="text-muted">Salvando…</span>
                  ) : x.tier === "ga" ? (
                    <button className="font-semibold underline" onClick={() => setTier(x, "haus")}>Promover a Parceiro Haus</button>
                  ) : (
                    <button className="underline" onClick={() => setTier(x, "ga")}>Voltar para GA</button>
                  )}
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan={6} className="td py-8 text-center text-sm text-muted">Nenhum corretor encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs font-light text-muted">
        Todo cadastro novo entra como Parceiro GA. A promoção a Parceiro Haus é feita aqui pelo administrador, após conferir a primeira venda efetivada.
      </p>
    </Section>
  );
}