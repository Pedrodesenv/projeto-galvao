import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { VendasAdmin } from "@/components/admin/vendas-admin";
import { getDevelopments, getPointsSummary, getRanking, nf } from "@/lib/conexao";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Vendas e pontos · Admin" };

export default async function Page() {
  await requireStaff();
  const [ranking, devs, sum] = await Promise.all([getRanking(), getDevelopments(), getPointsSummary()]);
  return (
    <>
      <AdminHeader title="Vendas e pontos" subtitle="Lance vendas efetivadas, divida parcerias e libere os pontos com a comissão." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Pontos creditados" value={nf(sum.accumulated - sum.pending)} />
        <Stat label="Pontos pendentes" value={nf(sum.pending)} />
        <Stat label="Pontos resgatados" value={nf(sum.redeemed)} />
        <Stat label="R$ por ponto" value="500" />
      </div>
      <VendasAdmin brokers={ranking.map((r) => r.name)} developments={devs.map((d) => d.name)} />
    </>
  );
}