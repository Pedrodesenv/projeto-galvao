import { ME, formatDate, getRanking } from "@/lib/conexao";

export const metadata = { title: "Ranking · Conexão GA" };

export default async function RankingPage() {
  const rows = await getRanking();
  return (
    <>
      <header className="mb-6 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="kicker">Comunidade</div>
          <h1 className="h-page mt-1 mb-2">Ranking do ciclo</h1>
          <p className="max-w-[62ch] text-sm font-light text-muted">
            Classificação dos corretores parceiros no ciclo 2026/2027. Pontos e valores de venda não são exibidos.
          </p>
        </div>
        <div className="card flex items-center gap-3 px-5 py-3">
          <div className="figure text-4xl">{ME.rank}<sup className="text-sm">º</sup></div>
          <div className="text-xs font-light text-muted">
            <div className="text-ink">Sua colocação</div>
            Atualizado em {formatDate(ME.rankUpdated)}
          </div>
        </div>
      </header>

      <section className="card">
        {rows.map((r) => (
          <div key={r.pos} className={`flex items-center gap-5 border-b border-line px-6 py-3.5 last:border-b-0 ${r.me ? "bg-tile" : ""}`}>
            <div className="figure w-10 text-xl">{r.pos}<sup className="text-[10px]">º</sup></div>
            <div className="grid size-9 place-items-center rounded-full bg-tile text-[11px] font-medium">{r.initials}</div>
            <div className="flex-1 text-sm font-medium">{r.name}</div>
            {r.me && <span className="text-xs font-light text-muted">Você</span>}
          </div>
        ))}
      </section>
    </>
  );
}