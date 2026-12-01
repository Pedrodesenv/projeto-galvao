import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { ComunicadosAdmin } from "@/components/admin/comunicados-admin";
import { getNotices } from "@/lib/conexao";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Comunicados · Admin" };

export default async function Page() {
  await requireStaff();
  const notices = await getNotices();
  return (
    <>
      <AdminHeader title="Comunicados" subtitle="Avisos, novidades e eventos que aparecem para os corretores no portal." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Publicados" value={notices.length} />
        <Stat label="Avisos" value={notices.filter((n) => n.kind === "aviso").length} />
        <Stat label="Novidades" value={notices.filter((n) => n.kind === "novidade").length} />
        <Stat label="Eventos" value={notices.filter((n) => n.kind === "evento").length} />
      </div>
      <ComunicadosAdmin initial={notices} />
    </>
  );
}
