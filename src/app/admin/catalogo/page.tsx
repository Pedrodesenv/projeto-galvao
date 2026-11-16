import { PageHeader, LevelBadge, Pill } from "@/components/ui";
import { getLevels, getRewards } from "@/lib/data";

export default async function Catalogo() {
  const [rewards, levels] = await Promise.all([getRewards(), getLevels()]);
  return (
    <>
      <PageHeader title="Catálogo de prêmios" subtitle="Prêmios com foto, descrição, valor em pontos e nível mínimo" action={<button className="btn">+ Novo prêmio</button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rewards.map((r) => (
          <article key={r.id} className="card overflow-hidden">
            <div className="grid h-36 place-items-center bg-gradient-to-br from-brand-soft to-surface-2 text-xs uppercase tracking-widest text-muted">Foto do prêmio</div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold leading-snug">{r.name}</h3>
                {r.featured && <Pill tone="brand">Principal</Pill>}
              </div>
              <p className="mt-1 text-sm text-muted">{r.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <div className="text-2xl font-extrabold text-brand">{r.pointsCost} <span className="text-xs font-semibold text-muted">pts</span></div>
                <div className="flex items-center gap-2 text-xs text-muted">Nível mín. <LevelBadge name={levels.find((l) => l.id === r.minLevelId)!.name} /></div>
              </div>
              <div className="mt-4 flex gap-2"><button className="btn-ghost flex-1 justify-center">Editar</button><button className="btn-ghost">{r.active ? "Desativar" : "Ativar"}</button></div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
