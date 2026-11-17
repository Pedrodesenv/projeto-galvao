import { ChangePasswordForm } from "@/components/change-password";
import { PageHeader } from "@/components/ui";

export default function Conta() {
  return (
    <>
      <PageHeader title="Minha conta" subtitle="Troque a sua senha de acesso" />
      <ChangePasswordForm />
    </>
  );
}
