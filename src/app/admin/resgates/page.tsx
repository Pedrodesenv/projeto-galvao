import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { ResgatesAdmin } from "@/components/admin/resgates-admin";
import { ME, getRedemptions } from "@/lib/conexao";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Resgates · Admin" };

export default async function Page() {
  await requireStaff();
  const list = await getRedemptions();
  return (
    <>
      <AdminHeader title="Resgates" subtitle="Acompanhe cada pedido: solicitado, aprovado, em compra e entregue." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Pedidos" value={list.length + 1} />
        <Stat label="Em andamento" value={list.filter((r) => r.stage < 4).length + 1} />
        <Stat label="Entregues" value={list.filter((r) => r.stage === 4).length} />
        <Stat label="Prazo de entrega" value="60 dias" />
      </div>
      <ResgatesAdmin initial={list} broker={ME.name} />
    </>
  );
}