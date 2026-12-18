import { requireSection } from "@/lib/session";
import Link from "next/link";
import { BrokerForm } from "@/components/broker-form";
import { PageHeader } from "@/components/ui";

export default async function NovoCorretor() {
  await requireSection("/admin/corretores/novo");
  return (
    <>
      <Link href="/admin/corretores" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Corretores</Link>
      <PageHeader title="Novo corretor" subtitle="Cria o cadastro e o acesso ao portal" />
      <BrokerForm />
    </>
  );
}
