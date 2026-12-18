import { EmpreendimentosAdmin } from "@/components/admin/empreendimentos-admin";
import { getDevelopments } from "@/lib/conexao";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Empreendimentos · Admin" };

export default async function Page() {
  await requireSection("/admin/empreendimentos");
  return <EmpreendimentosAdmin initial={await getDevelopments()} />;
}
