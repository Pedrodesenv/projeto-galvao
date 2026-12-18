import { VendasAdmin } from "@/components/admin/vendas-admin";
import { getDevelopments } from "@/lib/conexao";
import { getBrokerRoster } from "@/lib/data";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Vendas e pontos · Admin" };

export default async function Page() {
  await requireSection("/admin/vendas");
  const [roster, devs] = await Promise.all([getBrokerRoster(), getDevelopments()]);
  const brokers = roster.filter((r) => r.status === "aprovado" && r.active).map((r) => r.name);
  return <VendasAdmin brokers={brokers.length ? brokers : ["Nenhum corretor aprovado"]} developments={devs.map((d) => d.name)} />;
}
