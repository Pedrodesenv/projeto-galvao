import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { NotificacoesAdmin } from "@/components/admin/notificacoes-admin";
import { getPartners } from "@/lib/parceiros";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Notificações · Admin" };

export default async function Page() {
  await requireSection("/admin/notificacoes");
  const partners = await getPartners();
  return (
    <>
      <AdminHeader title="Notificações" subtitle="Envie avisos por público (todos, Haus, GA, aniversariantes ou lista) no portal e no WhatsApp." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Corretores ativos" value={partners.filter((p) => p.active).length} />
        <Stat label="Parceiro Haus" value={partners.filter((p) => p.tier === "haus").length} />
        <Stat label="Parceiro GA" value={partners.filter((p) => p.tier === "ga").length} />
        <Stat label="Canais" value="Portal + WhatsApp" />
      </div>
      <NotificacoesAdmin partners={partners} />
    </>
  );
}