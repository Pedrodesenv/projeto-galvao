import { AdminHeader } from "@/components/admin/admin-header";
import { RegulamentoAdmin } from "@/components/admin/regulamento-admin";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Regulamento · Admin" };

export default async function Page() {
  await requireStaff();
  return (
    <>
      <AdminHeader title="Regulamento" subtitle="Versão vigente do regulamento do Conexão GA e publicação de novas versões." />
      <RegulamentoAdmin />
    </>
  );
}