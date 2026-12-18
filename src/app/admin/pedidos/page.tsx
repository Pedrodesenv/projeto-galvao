import { requireSection } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import { RequestsBoard } from "@/components/requests-board";
import { getBrokers, getRequests, getRewards } from "@/lib/data";

export default async function Pedidos() {
  await requireSection("/admin/pedidos");
  const [requests, brokers, rewards] = await Promise.all([getRequests(), getBrokers(), getRewards()]);
  const rows = requests.map((r) => ({
    ...r,
    broker: brokers.find((b) => b.id === r.brokerId)?.name ?? "—",
    reward: rewards.find((x) => x.id === r.rewardId)?.name ?? "—",
  }));
  return (
    <>
      <PageHeader title="Pedidos de troca" subtitle="Ao solicitar, os pontos ficam reservados. Concluído desconta; Cancelado devolve ao saldo." />
      <RequestsBoard rows={rows} />
    </>
  );
}
