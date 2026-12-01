import { ME, formatDate, getPointsSummary, getStatement, nf } from "@/lib/conexao";

export const metadata = { title: "Extrato de pontos · Conexão GA" };

const BADGE = { pendente: "PENDENTE", creditado: "CREDITADO", debitado: "DEBITADO" } as const;

export default async function ExtratoPage() {
  const [rows, s] = await Promise.all([getStatement(), getPointsSummary()]);
  const kpis = [
    ["Disponível", s.available, true],
    ["Pendente", s.pending, false],
    ["Acumulado no ciclo", s.accumulated, false],
    ["Resgatado", s.redeemed, false],
  ] as const;

  return (
    <>
      <header className="mb-6 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="kicker">Pontos</div>
          <h1 className="h-page mt-1">Extrato de pontos</h1>
        </div>
        <div className="card rounded-full px-4 py-2 text-sm">
          <b className="font-medium">{nf(ME.balance)} pts</b>{" "}
          <span className="text-xs font-light text-muted">disponíveis</span>
        </div>
      </header>

      <div className="mb-6 grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {kpis.map(([label, value, brand]) => (
          <div key={label} className="card p-5">
            <div className="kicker">{label}</div>
            <div className={`figure mt-4 text-4xl ${brand ? "text-brand" : ""}`}>{nf(value)}</div>
          </div>
        ))}
      </div>

      <section className="card">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-6 py-5">
          <h2 className="text-lg font-medium">Movimentações</h2>
          <span className="text-xs font-light text-muted">R$ 500 em vendas efetivadas = 1 ponto</span>
        </div>
        {rows.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line px-6 py-4 last:border-b-0">
            <div className="w-24 text-xs font-light text-muted">{formatDate(r.date)}</div>
            <div className="min-w-[220px] flex-1">
              <div className="text-sm font-medium">{r.title}</div>
              <div className="text-[11px] font-light text-muted">{r.detail}</div>
            </div>
            <span className="rounded border border-line px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted">
              {BADGE[r.status]}
            </span>
            <div className="w-20 text-right text-sm font-medium">
              {r.points > 0 ? "+" : "−"}{nf(Math.abs(r.points))}
            </div>
          </div>
        ))}
        <p className="border-t border-line px-6 py-4 text-xs font-light text-muted">
          Discorda de alguma pontuação ou da divisão de uma venda em parceria? Você tem até 30 dias após o
          crédito para <a href="#" className="underline">abrir uma contestação</a>.
        </p>
      </section>
    </>
  );
}