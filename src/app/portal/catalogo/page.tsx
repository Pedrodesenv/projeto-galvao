import { ClaimButton } from "@/components/claim-button";
import { LevelBadge, PageHeader } from "@/components/ui";
import { availablePoints, getCurrentBroker, getLevels, getMyRequests, getRewards, levelFor } from "@/lib/data";

export default async function Catalogo() {
  const [broker, levels, rewards, requests] = await Promise.all([getCurrentBroker(), getLevels(), getRewards(), getMyRequests()]);
  const level = levelFor(broker.salesInWindow, levels);
  const pts = availablePoints(broker);
  const open = new Set(requests.filter((r) => r.brokerId === broker.id && (r.status === "novo" || r.status === "em_contato")).map((r) => r.rewardId));

  return (
    <>
      <PageHeader title="Catálogo de prêmios" subtitle={`Você tem ${pts} pts disponíveis e está no nível ${level.name}.`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rewards.filter((r) => r.active).map((r) => {
          const minLevel = levels.find((l) => l.id === r.minLevelId)!;
          const levelOk = level.id >= minLevel.id;
          const pct = Math.min(100, (pts / r.pointsCost) * 100);
          return (
            <article key={r.id} className="card overflow-hidden">
              {r.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.imageUrl} alt={r.name} className="h-36 w-full object-cover" />
              ) : (
                <div className="grid h-36 place-items-center bg-gradient-to-br from-brand-soft to-surface-2 text-xs uppercase tracking-widest text-muted">Foto do prêmio</div>
              )}
              <div className="p-5">
                <h3 className="font-bold leading-snug">{r.name}</h3>
                <p className="mt-1 text-sm text-muted">{r.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-2xl font-extrabold">{r.pointsCost} <span className="text-xs font-semibold text-muted">pts</span></div>
                  <LevelBadge name={minLevel.name} />
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} /></div>
                <div className="mt-4"><ClaimButton rewardId={r.id} cost={r.pointsCost} available={pts} minLevelName={minLevel.name} levelOk={levelOk} alreadyRequested={open.has(r.id)} soldOut={r.stockLeft === 0} /></div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
