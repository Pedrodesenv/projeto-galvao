import { requireSection } from "@/lib/session";
import { ChangePasswordForm } from "@/components/change-password";
import { PageHeader } from "@/components/ui";

export default async function Conta() {
  await requireSection("/admin/conta");
  return (
    <>
      <PageHeader title="Minha conta" subtitle="Troque a sua senha de acesso" />
      <ChangePasswordForm />
    </>
  );
}
