import { ContaDados } from "@/components/conta-dados";
import { ChangePasswordForm } from "@/components/change-password";
import { PageHeader } from "@/components/ui";

export default function Conta() {
  return (
       <>
      <PageHeader title="Minha conta" subtitle="Seus dados pessoais e a senha de acesso" />
      <ContaDados name="Bruno Lino" email="bruno@exemplo.com.br" />
      <ChangePasswordForm />
    </>
  );
}
