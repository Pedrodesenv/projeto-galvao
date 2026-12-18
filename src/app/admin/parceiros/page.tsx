import Link from "next/link";
import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { ParceirosAdmin } from "@/components/admin/parceiros-admin";
import { getPartners } from "@/lib/parceiros";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Parceiros · Admin" };

export default async function Page() {
  const user = await requireSection("/admin/parceiros");
  const list = await getPartners();
  return (
    <>
      <AdminHeader title="Parceiros" subtitle="Todo corretor entra como Parceiro GA. Promova a Parceiro Haus após conferir a primeira venda." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Parceiro Haus" value={list.filter((x) => x.tier === "haus").length} />
        <Stat label="Parceiro GA" value={list.filter((x) => x.tier === "ga").length} />
        <Stat label="Cadastrados pelo Primeiro acesso" value={list.filter((x) => x.selfSignup).length} />
        <Stat label="Desativados" value={list.filter((x) => !x.active).length} />
      </div>
      <div className="mt-4 text-right">
        <Link href="/admin/corretores/novo" className="btn">+ Novo corretor</Link>
      </div>
      <ParceirosAdmin initial={list} canEdit={user.role === "admin"} />
    </>
  );
}