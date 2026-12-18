import { AgendaAdmin } from "@/components/admin/agenda-admin";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Eventos · Admin" };

export default async function Page() {
  const me = await requireSection("/admin/agenda");
  return <AgendaAdmin canCreate={me.role !== "comercial"} />;
}
