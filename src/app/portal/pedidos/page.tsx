import { PageHeader, Pill } from "@/components/ui";
import { dateBR, getCurrentBroker, getLedger, getMyRequests, getRewards } from "@/lib/data";
import { STATUS_LABEL } from "@/lib/types";

const kindLabel = { ganho: "Ganho", troca: "Troca", vencido: "Vencido", ajuste: "Ajuste" } as const;

export default async function Pedidos() {
  const broker = await getCurrentBroker();
  const [requests, rewards, ledger] = await Promise.all([getMyRequests(), getRewards(), getLedger(broker.id)]);
  const mine = requests.filter((r) => r.brokerId === broker.id);

  return (
    <>
      <PageHeader title="Pedidos e pontos" subtitle="Acompanhe suas trocas e o histórico de pontos." />

      <section className="card p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Meus pedidos de troca</h2>
        {mine.length === 0 && <p className="text-sm text-muted">Você ainda não fez nenhum pedido. Veja o catálogo de prêmios.</p>}
        <ul className="divide-y divide-line">
          {mine.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <div className="font-semibold">{rewards.find((x) => x.id === r.rewardId)?.name}</div>
                <div className="text-xs text-muted">{r.pointsCost} pts · {dateBR(r.createdAt)}</div>
              </div>
              <Pill tone={r.status === "concluido" ? "ok" : r.status === "cancelado" ? "bad" : "brand"}>{STATUS_LABEL[r.status]}</Pill>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">Nossa equipe entra em contato para combinar a entrega. Enquanto o pedido está aberto, os pontos ficam reservados.</p>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Extrato de pontos</h2>
        <ul className="divide-y divide-line">
          {ledger.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <div className="font-semibold">{l.reason}</div>
                <div className="text-xs text-muted">{kindLabel[l.kind]} · {dateBR(l.date)}{l.expiresOn && ` · vence em ${dateBR(l.expiresOn)}`}</div>
              </div>
              <div className={`font-bold ${l.points >= 0 ? "text-ok" : "text-bad"}`}>{l.points > 0 ? "+" : ""}{l.points}</div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
