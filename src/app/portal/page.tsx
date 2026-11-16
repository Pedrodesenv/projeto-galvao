import { LevelBadge, PageHeader } from "@/components/ui";
import { availablePoints, dateBR, pts as pontos, getCampaign, getCurrentBroker, getLedger, getLevels, getRewards, levelFor } from "@/lib/data";

export default async function MinhasMetas() {
  const [broker, levels, campaign, rewards] = await Promise.all([getCurrentBroker(), getLevels(), getCampaign(), getRewards()]);
  const ledger = await getLedger(broker.id);
  const level = levelFor(broker.salesInWindow, levels);
  const next = levels.find((l) => l.minSales > broker.salesInWindow);
  const levelPct = next ? Math.min(100, ((broker.salesInWindow - level.minSales) / (next.minSales - level.minSales)) * 100) : 100;

  const pts = availablePoints(broker);
  const ruler = [...rewards].filter((r) => r.active).sort((a, b) => a.pointsCost - b.pointsCost);
  const nextReward = ruler.find((r) => r.pointsCost > pts);
  const goalPct = campaign ? Math.min(100, (pts / campaign.goalPoints) * 100) : 0;
  const expiring = ledger.filter((l) => l.expiresOn).sort((a, b) => a.expiresOn!.localeCompare(b.expiresOn!))[0];

  return (
    <>
      <PageHeader title="Minhas metas e conquistas" subtitle={`Olá, ${broker.name.split(" ")[0]}. Acompanhe seu desempenho e desbloqueie benefícios exclusivos.`} />

      <section className="card p-5 md:p-6">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Nível de parceria atual</div>
        <div className="mt-2 flex items-end justify-between gap-4">
          <div className="text-4xl font-extrabold uppercase tracking-tight md:text-5xl">{level.name}</div>
          <div className="text-right text-sm font-semibold">{next ? `Faltam ${next.minSales - broker.salesInWindow} para ${next.name}` : "Nível máximo"}</div>
        </div>
        <div className="mt-1 text-xs text-muted">{broker.salesInWindow} {broker.salesInWindow === 1 ? "venda válida" : "vendas válidas"} nos últimos 18 meses</div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(levelPct, 4)}%` }} /></div>
      </section>

      {campaign && (
      <section className="card mt-4 p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase">
          <span className="rounded-md bg-brand px-2 py-1 text-black">Campanha ativa</span>
          <span className="rounded-md border border-line px-2 py-1 text-muted">{dateBR(campaign.startsOn)} a {dateBR(campaign.endsOn)}</span>
        </div>
        <h2 className="mt-3 text-2xl font-extrabold uppercase leading-tight md:text-3xl">{campaign.name}</h2>
        <p className="text-sm text-muted">Desbloqueie prêmios exclusivos conforme sua pontuação.</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface-2 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Seu saldo</div>
            <div className="mt-1 text-3xl font-extrabold">{pts} <span className="text-sm font-medium text-muted">/ {campaign.goalPoints} pts</span></div>
            {broker.reserved > 0 && <div className="text-xs text-muted">{broker.reserved} pts reservados em pedidos</div>}
          </div>
          <div className="rounded-xl border border-line bg-surface-2 p-4">
            <div className="flex justify-between text-[11px] font-semibold uppercase tracking-wider text-muted"><span>Progresso da meta</span><span className="text-ink">{Math.round(goalPct)}%</span></div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-brand" style={{ width: `${goalPct}%` }} /></div>
            {expiring && <div className="mt-3 text-xs text-muted">{pontos(expiring.points)} {expiring.points === 1 ? "vence" : "vencem"} em {dateBR(expiring.expiresOn!)}</div>}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
          <span>Régua de prêmios</span>
          {nextReward && <span className="normal-case text-ink">Faltam {pontos(nextReward.pointsCost - pts)} para {nextReward.name}</span>}
        </div>
        <ol className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
          {ruler.map((r) => {
            const done = pts >= r.pointsCost;
            return (
              <li key={r.id} className={`rounded-xl border p-3 ${done ? "border-brand/60 bg-brand-soft" : "border-line bg-surface-2"}`}>
                <div className={`text-xs font-bold ${done ? "text-brand" : "text-muted"}`}>{r.pointsCost} PTS {done && "✓"}</div>
                <div className="mt-1 text-sm font-semibold leading-snug">{r.name}</div>
                {r.featured && <div className="mt-1 text-[10px] font-bold uppercase text-muted">Prêmio principal</div>}
              </li>
            );
          })}
        </ol>
      </section>
      )}

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Mapa de benefícios</h2>
        <p className="mb-3 text-xs text-muted">O nível conta as vendas dos últimos 18 meses.</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {levels.map((l) => {
            const current = l.id === level.id;
            const locked = l.minSales > broker.salesInWindow;
            return (
              <div key={l.id} className={`card p-4 ${locked ? "opacity-60" : ""} ${current ? "ring-1 ring-brand/70" : ""}`}>
                <div className="flex items-center justify-between"><LevelBadge name={l.name} />{current && <span className="text-[10px] font-bold uppercase text-brand">Nível atual</span>}</div>
                <div className="mt-2 text-xs text-muted">{l.minSales === 0 ? "Nível inicial" : `${l.minSales}+ vendas em 18 meses`}</div>
                <ul className="mt-3 space-y-1.5 text-xs text-muted">{l.benefits.map((b) => <li key={b} className="flex gap-2"><span className="text-brand">›</span>{b}</li>)}</ul>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
