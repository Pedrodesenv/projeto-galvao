import { requireSection } from "@/lib/session";
import Link from "next/link";
import { ActiveToggle } from "@/components/active-toggle";
import { LevelBadge, PageHeader, Pill } from "@/components/ui";
import { getLevels, getRewards } from "@/lib/data";

export default async function Catalogo() {
  await requireSection("/admin/catalogo");
  const [rewards, levels] = await Promise.all([getRewards(), getLevels()]);
  return (
    <>
      <PageHeader
        title="Catálogo de prêmios"
        subtitle="Prêmios com foto, descrição, valor em pontos, nível mínimo e estoque"
        action={<Link href="/admin/catalogo/novo" className="btn">+ Novo prêmio</Link>}
      />
      {rewards.length === 0 && <p className="text-sm text-muted">Nenhum prêmio cadastrado ainda.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rewards.map((r) => (
          <article key={r.id} className={`card overflow-hidden ${r.active ? "" : "opacity-60"}`}>
            {r.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.imageUrl} alt={r.name} className="h-36 w-full object-cover" />
            ) : (
              <div className="grid h-36 place-items-center bg-gradient-to-br from-brand-soft to-surface-2 text-xs uppercase tracking-widest text-muted">Sem foto</div>
            )}
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold leading-snug">{r.name}</h3>
                <div className="flex shrink-0 gap-1">
                  {r.featured && <Pill tone="brand">Principal</Pill>}
                  {!r.active && <Pill tone="bad">Inativo</Pill>}
                </div>
              </div>
              <p className="mt-1 text-sm text-muted">{r.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <div className="text-2xl font-extrabold text-brand">{r.pointsCost} <span className="text-xs font-semibold text-muted">pts</span></div>
                <div className="flex items-center gap-2 text-xs text-muted">Nível mín. <LevelBadge name={levels.find((l) => l.id === r.minLevelId)?.name ?? "—"} /></div>
              </div>
              <div className="mt-2 text-xs text-muted">
                {r.stock === null ? "Estoque ilimitado" : r.stockLeft === 0 ? "Esgotado" : `Estoque: ${r.stock} (${r.stockLeft} livre${r.stockLeft === 1 ? "" : "s"} após pedidos em aberto)`}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Link href={`/admin/catalogo/${r.id}`} className="btn-ghost flex-1 justify-center">Editar</Link>
                <ActiveToggle kind="reward" id={r.id} active={r.active} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
