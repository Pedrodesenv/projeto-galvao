import { TierLocked } from "@/components/tier-locked";
import { formatDate, getPointsSummary, getStatement, nf } from "@/lib/conexao";
import { getTier } from "@/lib/tier";

export const metadata = { title: "Extrato de pontos · Conexão GA" };

const BADGE = {
  pendente: { label: "Pendente", cls: "border border-ink/40 text-ink" },
  creditado: { label: "Creditado", cls: "bg-surface-2 text-ink/75" },
  debitado: { label: "Debitado", cls: "bg-surface-2 text-ink/75" },
} as const;

export default async function ExtratoPage() {
  if ((await getTier()) === "ga") {
    return (
      <TierLocked
        title="Seus pontos começam na primeira venda"
        body="A cada R$ 500 em vendas efetivadas, você acumula 1 ponto. A venda que torna você Parceiro Haus já pontua: os pontos aparecem aqui como pendentes e entram no saldo junto com a liberação da comissão."
      />
    );
  }

  const [rows, s] = await Promise.all([getStatement(), getPointsSummary()]);
  const kpis = [
    ["Disponível", s.available, true],
    ["Pendente", s.pending, false],
    ["Acumulado no ciclo", s.accumulated, false],
    ["Resgatado", s.redeemed, false],
  ] as const;

  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map(([label, value, brand]) => (
          <div key={label} className="card px-5 py-6">
            <div className="kicker">{label}</div>
            <div className={`figure mt-4 text-[32px] leading-none ${brand ? "text-brand" : ""}`}>{nf(value)}</div>
          </div>
        ))}
      </div>

      <section className="card">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-5 py-5">
          <h2 className="text-lg font-normal">Movimentações</h2>
          <span className="text-xs font-light text-muted">R$ 500 em vendas efetivadas = 1 ponto</span>
        </div>
        {rows.length === 0 && (
          <p className="px-5 py-10 text-center text-sm font-light text-muted">
            Você ainda não tem movimentações. Seus pontos aparecem aqui quando uma venda sua tiver a comissão liberada.
          </p>
        )}
        {rows.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line px-5 py-4 last:border-b-0">
            <div className="w-24 text-xs font-light text-muted">{formatDate(r.date)}</div>
            <div className="min-w-[220px] flex-1">
              <div className="text-sm">{r.title}</div>
              <div className="text-[11px] font-light text-muted">{r.detail}</div>
            </div>
            <span className={`px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] ${BADGE[r.status].cls}`}>
              {BADGE[r.status].label}
            </span>
            <div className="w-20 text-right text-sm font-medium">
              {r.points > 0 ? "+" : "−"}{nf(Math.abs(r.points))}
            </div>
          </div>
        ))}
        <p className="border-t border-line px-5 py-4 text-xs font-light text-muted">
          Discorda de alguma pontuação ou da divisão de uma venda em parceria? Você tem até 30 dias após o
          crédito para <a href="#" className="underline">abrir uma contestação</a>.
        </p>
      </section>
    </>
  );
}