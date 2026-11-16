import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelBadge, PageHeader, Pill, Stat } from "@/components/ui";
import { availablePoints, brl, getBroker, getLevels, getRequests, getRewards, levelFor } from "@/lib/data";
import { STATUS_LABEL } from "@/lib/types";

export default async function BrokerPage({ params }: PageProps<"/admin/corretores/[id]">) {
  const { id } = await params;
  const broker = await getBroker(id);
  if (!broker) notFound();

  const [levels, requests, rewards] = await Promise.all([getLevels(), getRequests(), getRewards()]);
  const level = levelFor(broker.salesInWindow, levels);
  const next = levels.find((l) => l.minSales > broker.salesInWindow);
  const mine = requests.filter((r) => r.brokerId === broker.id);

  return (
    <>
      <Link href="/admin/corretores" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Corretores</Link>
      <PageHeader
        title={broker.name}
        subtitle={`${broker.email} · ${broker.phone} · CRECI ${broker.creci}`}
        action={<button className="btn-ghost">{broker.active ? "Desativar acesso" : "Reativar acesso"}</button>}
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Nível" value={<LevelBadge name={level.name} />} hint={next ? `Faltam ${next.minSales - broker.salesInWindow} venda(s) para ${next.name}` : "Nível máximo"} />
        <Stat label="Vendas (18 meses)" value={broker.salesInWindow} />
        <Stat label="VGV" value={brl(broker.vgvCents)} />
        <Stat label="Pontos disponíveis" value={availablePoints(broker)} hint={broker.reserved ? `${broker.reserved} reservados em pedidos` : undefined} />
      </div>
      <section className="card mt-4 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">Pedidos de troca</h2>
          <button className="btn-ghost">Ajuste manual de pontos</button>
        </div>
        {mine.length === 0 && <p className="text-sm text-muted">Nenhum pedido até agora.</p>}
        <ul className="divide-y divide-line">
          {mine.map((r) => (
            <li key={r.id} className="flex items-center justify-between py-3 text-sm">
              <span>{rewards.find((x) => x.id === r.rewardId)?.name} · {r.pointsCost} pts</span>
              <Pill tone={r.status === "concluido" ? "ok" : r.status === "cancelado" ? "bad" : "brand"}>{STATUS_LABEL[r.status]}</Pill>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
