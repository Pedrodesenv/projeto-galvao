import { requireSection } from "@/lib/session";
import { PageHeader, LevelBadge } from "@/components/ui";
import { dateBR, getBrokers, getCampaign, getLevels, getRewards, levelFor } from "@/lib/data";

export default async function Niveis() {
  await requireSection("/admin/niveis");
  const [levels, brokers, campaign, rewards] = await Promise.all([getLevels(), getBrokers(), getCampaign(), getRewards()]);
  const ruler = [...rewards].filter((r) => r.active).sort((a, b) => a.pointsCost - b.pointsCost);

  return (
    <>
      <PageHeader title="Níveis e metas" subtitle="O nível conta as vendas dos últimos 18 meses. Os pontos vêm da campanha ativa." />

      <section className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {levels.map((l) => (
          <div key={l.id} className="card p-5">
            <div className="flex items-center justify-between">
              <LevelBadge name={l.name} />
              <span className="text-xs text-muted">{(() => { const n = brokers.filter((b) => b.active && levelFor(b.salesInWindow, levels).id === l.id).length; return `${n} ${n === 1 ? "corretor" : "corretores"}`; })()}</span>
            </div>
            <div className="mt-3 text-sm font-semibold">{l.minSales === 0 ? "Nível inicial" : `${l.minSales}+ vendas em 18 meses`}</div>
            <ul className="mt-3 space-y-1.5 text-xs text-muted">
              {l.benefits.map((b) => <li key={b} className="flex gap-2"><span className="text-brand">›</span>{b}</li>)}
            </ul>
          </div>
        ))}
      </section>

      {campaign && (
      <section className="card p-5">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-brand">Campanha ativa</div>
        <h2 className="text-xl font-extrabold uppercase">{campaign.name}</h2>
        <p className="text-sm text-muted">Período: {dateBR(campaign.startsOn)} a {dateBR(campaign.endsOn)} · Meta: {campaign.goalPoints} pts</p>
        <ol className="mt-5 grid gap-3 md:grid-cols-5">
          {ruler.map((r) => (
            <li key={r.id} className="rounded-xl border border-line bg-surface-2 p-4">
              <div className="text-xs font-bold text-brand">{r.pointsCost} PTS</div>
              <div className="mt-1 text-sm font-semibold leading-snug">{r.name}</div>
              {r.featured && <div className="mt-2 text-[10px] font-bold uppercase text-brand">Prêmio principal</div>}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-muted">A regra de pontuação (pontos por venda ou por R$ vendido) ainda será confirmada pela empresa.</p>
      </section>
      )}
    </>
  );
}
