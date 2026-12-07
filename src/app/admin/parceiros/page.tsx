import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { ParceirosAdmin } from "@/components/admin/parceiros-admin";
import { getPartners } from "@/lib/parceiros";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Parceiros · Admin" };

export default async function Page() {
  await requireStaff();
  const list = await getPartners();
  const month = new Date().getMonth();
  return (
    <>
      <AdminHeader title="Parceiros" subtitle="Cadastre corretores, envie as credenciais e promova a Parceiro Haus após a primeira venda." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Parceiro Haus" value={list.filter((x) => x.tier === "haus").length} />
        <Stat label="Parceiro GA" value={list.filter((x) => x.tier === "ga").length} />
        <Stat label="GA com venda no Sienge" value={list.filter((x) => x.tier === "ga" && x.salesInSienge > 0).length} />
        <Stat label="Aniversariantes do mês" value={list.filter((x) => Number(x.birthday.slice(5, 7)) === month + 1).length} />
      </div>
      <ParceirosAdmin initial={list} />
    </>
  );
}