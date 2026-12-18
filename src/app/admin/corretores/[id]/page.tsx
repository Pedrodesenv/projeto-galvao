import Link from "next/link";
import { notFound } from "next/navigation";
import { AdjustPointsForm } from "@/components/adjust-points";
import { BrokerAccess } from "@/components/broker-access";
import { BrokerForm } from "@/components/broker-form";
import { LevelBadge, PageHeader, Pill, Stat } from "@/components/ui";
import { availablePoints, brl, dateBR, getBroker, getLedger, getLevels, getRequests, getRewards, levelFor } from "@/lib/data";
import { requireSection } from "@/lib/session";
import { STATUS_LABEL } from "@/lib/types";

const KIND_LABEL = { ganho: "Ganho", troca: "Troca", vencido: "Vencido", ajuste: "Ajuste manual" } as const;

export default async function BrokerPage({ params }: PageProps<"/admin/corretores/[id]">) {
  const { id } = await params;
  const user = await requireSection("/admin/corretores");
  const broker = await getBroker(id);
  if (!broker) notFound();

  const [levels, requests, rewards, ledger] = await Promise.all([getLevels(), getRequests(), getRewards(), getLedger(broker.id)]);
  const level = levelFor(broker.salesInWindow, levels);
  const next = levels.find((l) => l.minSales > broker.salesInWindow);
  const mine = requests.filter((r) => r.brokerId === broker.id);
  const isAdmin = user.role === "admin";

  return (
    <>
      <Link href="/admin/corretores" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Corretores</Link>
      <PageHeader
        title={broker.name}
        subtitle={`${broker.email}${broker.phone ? ` · ${broker.phone}` : ""}${broker.creci ? ` · CRECI ${broker.creci}` : ""}`}
        action={broker.active ? <Pill tone="ok">Acesso ativo</Pill> : <Pill tone="bad">Acesso desativado</Pill>}
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Nível" value={<LevelBadge name={level.name} />} hint={next ? `Faltam ${next.minSales - broker.salesInWindow} venda(s) para ${next.name}` : "Nível máximo"} />
        <Stat label="Vendas (18 meses)" value={broker.salesInWindow} />
        <Stat label="VGV" value={brl(broker.vgvCents)} />
        <Stat label="Pontos disponíveis" value={availablePoints(broker)} hint={broker.reserved ? `${broker.reserved} reservados em pedidos` : undefined} />
      </div>

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Pedidos de troca</h2>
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

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Extrato de pontos</h2>
        {ledger.length === 0 && <p className="text-sm text-muted">Nenhuma movimentação ainda.</p>}
        <ul className="divide-y divide-line">
          {ledger.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="min-w-0">
                <span className="font-medium">{KIND_LABEL[l.kind]}</span>
                {l.reason && <span className="text-muted"> · {l.reason}</span>}
                <span className="block text-xs text-muted">{dateBR(l.date)}</span>
              </span>
              <span className={`shrink-0 font-bold ${l.points >= 0 ? "text-ok" : "text-bad"}`}>{l.points > 0 ? "+" : ""}{l.points} pts</span>
            </li>
          ))}
        </ul>
      </section>

      {isAdmin && (
        <section className="card mt-4 p-5">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Ajuste manual de pontos</h2>
          <AdjustPointsForm brokerId={broker.id} />
        </section>
      )}

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Dados do corretor</h2>
        <BrokerForm broker={{ id: broker.id, name: broker.name, email: broker.email, phone: broker.phone, creci: broker.creci }} />
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Acesso ao portal</h2>
        <BrokerAccess brokerId={broker.id} active={broker.active} canReset={isAdmin} />
      </section>
    </>
  );
}
