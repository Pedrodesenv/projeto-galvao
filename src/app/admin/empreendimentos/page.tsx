import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { EmpreendimentosAdmin } from "@/components/admin/empreendimentos-admin";
import { getDevelopments } from "@/lib/conexao";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Empreendimentos · Admin" };

export default async function Page() {
  await requireStaff();
  const devs = await getDevelopments();
  return (
    <>
      <AdminHeader title="Empreendimentos" subtitle="Books, tabelas, plantas e materiais de divulgação na versão vigente." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Empreendimentos" value={devs.length} />
        <Stat label="Lançamentos" value={devs.filter((d) => d.status === "lancamento").length} />
        <Stat label="Materiais" value={devs.reduce((n, d) => n + d.files.length, 0)} />
      </div>
      <EmpreendimentosAdmin initial={devs} />
    </>
  );
}