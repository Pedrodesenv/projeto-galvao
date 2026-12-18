"use client";

import { STAGES, formatDate, nf } from "@/lib/conexao";
import { usePortal } from "@/components/portal-state";
import { ProductIcon } from "@/components/product-icon";
import { TierLocked } from "@/components/tier-locked";

export function ResgatesView() {
  const { haus, orders } = usePortal();

  if (!haus) {
    return (
      <TierLocked
        title="Resgates exclusivos para Parceiros Haus"
        body="Você já pode navegar pelo catálogo e montar sua wishlist. Depois da sua primeira venda Galvão Amorim, os itens passam a ser resgatáveis com os seus pontos."
      />
    );
  }

  return (
    <div className="space-y-4">
      {orders.length === 0 && <div className="card p-10 text-center text-sm font-light text-muted">Você ainda não fez nenhum resgate.</div>}
      {orders.map((o) => (
        <article key={o.id} className="card flex flex-col gap-[18px] p-5 md:p-6">
          <div className="flex flex-wrap justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="grid size-16 shrink-0 place-items-center bg-surface-2 text-muted"><ProductIcon name={o.icon ?? "bag"} className="size-9" /></div>
              <div>
                <div className="kicker">Pedido {o.code} · {formatDate(o.date)}</div>
                <div className="mt-1 text-base font-semibold">{o.brand} · {o.name}</div>
                <div className="mt-0.5 text-[13px] text-muted">{o.variant}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-base font-bold">−{nf(o.points)} pts</div>
              <div className="mt-0.5 text-[13px] text-muted">
                {o.stage === 4 && o.deliveredAt ? `Entregue em ${formatDate(o.deliveredAt)}` : o.due ? `Entrega até ${formatDate(o.due)}` : ""}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {STAGES.map((label, i) => (
              <div key={label}>
                <div className={`h-[3px] rounded ${i < o.stage ? "bg-brand" : "bg-line"}`} />
                <div className={`mt-2 text-xs ${i < o.stage ? "font-bold text-ink" : "text-muted"}`}>{label}</div>
              </div>
            ))}
          </div>
          {o.postDone ? (
            <div className="flex items-center gap-2 text-[13px] text-ink/80">
              <svg viewBox="0 0 24 24" className="size-4 text-brand" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              Publicação nas redes validada pela equipe GA.
            </div>
          ) : (
            <div className="bg-bg px-3.5 py-3 text-[13px] leading-relaxed text-ink/80">
              Quando receber, publique uma foto ou vídeo marcando @galvaoamorim em até 5 dias e envie o link por aqui. A publicação libera seus próximos resgates.
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
