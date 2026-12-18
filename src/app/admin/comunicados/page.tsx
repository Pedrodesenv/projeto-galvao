import { ComunicadosAdmin } from "@/components/admin/comunicados-admin";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Comunicados · Admin" };

export default async function Page() {
  await requireSection("/admin/comunicados");
  return <ComunicadosAdmin />;
}
