import { TierLocked } from "@/components/tier-locked";
import { ME, STAGES, formatDate, getRedemptions, nf } from "@/lib/conexao";
import { getTier } from "@/lib/tier";

export const metadata = { title: "Meus resgates · Conexão GA" };

export default async function ResgatesPage() {
  if ((await getTier()) === "ga") {
    return (
      <TierLocked
        title="Resgates exclusivos para Parceiros Haus"
        body="Você já pode navegar pelo catálogo e montar sua wishlist. Depois da sua primeira venda Galvão Amorim, os itens passam a ser resgatáveis com os seus pontos."
      />
    );
  }
  const list = await getRedemptions();
  return (
    <>
      <header className="mb-6 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="kicker">Pontos</div>
          <h1 className="h-page mt-1">Meus resgates</h1>
        </div>
        <div className="card rounded-full px-4 py-2 text-sm">
          <b className="font-medium">{nf(ME.balance)} pts</b>{" "}
          <span className="text-xs font-light text-muted">disponíveis</span>
        </div>
      </header>

      {list.length === 0 && (
        <div className="card p-10 text-center text-sm font-light text-muted">Você ainda não fez nenhum resgate.</div>
      )}

      <div className="space-y-4">
        {list.map((r) => (
          <article key={r.id} className="card p-6">
            <div className="flex flex-wrap items-start gap-4">
              <div className="grid size-14 shrink-0 place-items-center rounded bg-tile text-muted">
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.2}>
                  <path d="M4 20l1-4L17 4l3 3L8 19l-4 1z" />
                </svg>
              </div>
              <div className="min-w-[220px] flex-1">
                <div className="kicker">Pedido {r.code} · {formatDate(r.date)}</div>
                <h2 className="mt-1 text-[15px] font-medium">{r.brand} · {r.name}</h2>
                <p className="text-xs font-light text-muted">{r.variant}</p>
              </div>
              <div className="text-right">
                <div className="text-[15px] font-medium">−{nf(r.points)} pts</div>
                {r.deliveredAt && <div className="text-xs font-light text-muted">Entregue em {formatDate(r.deliveredAt)}</div>}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-3">
              {STAGES.map((label, i) => (
                <div key={label}>
                  <div className={`h-0.5 ${i < r.stage ? "bg-brand" : "bg-line"}`} />
                  <div className={`mt-2 text-xs ${i < r.stage ? "font-medium" : "font-light text-muted"}`}>{label}</div>
                </div>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs font-light text-muted">
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8}><path d="M20 6L9 17l-5-5" /></svg>
              {r.note}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}