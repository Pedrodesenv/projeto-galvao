"use client";

import Link from "next/link";
import { formatDate, nf, type StatementStatus } from "@/lib/conexao";
import { usePortal } from "@/components/portal-state";
import { TierLocked } from "@/components/tier-locked";

const BADGE: Record<StatementStatus, { label: string; cls: string }> = {
  pendente: { label: "Pendente", cls: "border border-ink/40 text-ink" },
  creditado: { label: "Creditado", cls: "bg-surface-2 text-ink/75" },
  debitado: { label: "Debitado", cls: "bg-surface-2 text-ink/75" },
};

export function ExtratoView() {
  const { haus, balance, pending, redeemed, moves, say } = usePortal();

  if (!haus) {
    return (
      <TierLocked
        title="Seus pontos começam na primeira venda"
        body="A cada R$ 500 em vendas efetivadas, você acumula 1 ponto. A venda que torna você Parceiro Haus já pontua: os pontos aparecem aqui como pendentes e entram no saldo junto com a liberação da comissão."
      />
    );
  }

  // Acumulado no ciclo = tudo que já foi creditado (o saldo é isso menos o que já foi resgatado).
  const accumulated = moves.filter((m) => m.status === "creditado").reduce((s, m) => s + m.points, 0);
  const kpis = [["Disponível", balance, true], ["Pendente", pending, false], ["Acumulado no ciclo", accumulated, false], ["Resgatado", redeemed, false]] as const;

  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map(([label, value, brand]) => (
          <div key={label} className="card px-5 py-5">
            <div className="kicker">{label}</div>
            <div className={`figure mt-2 text-[32px] leading-none ${brand ? "text-brand" : ""}`}>{nf(value)}</div>
          </div>
        ))}
      </div>

      <section className="card">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-5">
          <h2 className="text-lg font-semibold">Movimentações</h2>
          <span className="text-[13px] text-muted">R$ 500 em vendas efetivadas = 1 ponto</span>
        </div>
        {moves.length === 0 && (
          <p className="px-5 py-10 text-center text-sm font-light text-muted">
            Você ainda não tem movimentações. Seus pontos aparecem aqui quando uma venda sua tiver a comissão liberada.
          </p>
        )}
        {moves.map((m) => (
          <div key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-5 py-4">
            <div className="w-[92px] text-[13px] text-ink/75">{formatDate(m.date)}</div>
            <div className="min-w-[220px] flex-[1_1_260px]">
              <div className="text-sm font-semibold">{m.title}</div>
              <div className="mt-0.5 text-xs text-muted">{m.detail}</div>
            </div>
            <span className={`px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${BADGE[m.status].cls}`}>{BADGE[m.status].label}</span>
            <div className="w-24 text-right text-[15px] font-bold">{m.points > 0 ? "+" : "−"}{nf(Math.abs(m.points))}</div>
          </div>
        ))}
        <p className="border-t border-line px-5 py-4 text-[13px] leading-relaxed text-ink/75">
          Discorda de alguma pontuação ou da divisão de uma venda em parceria? Você tem até 30 dias após o crédito para{" "}
          <button type="button" className="font-semibold text-brand underline underline-offset-[3px]" onClick={() => say("Na versão final, abre o formulário de contestação.")}>abrir uma contestação</button>.
        </p>
      </section>
      <p className="sr-only"><Link href="/portal/resgates">Meus resgates</Link></p>
    </>
  );
}
