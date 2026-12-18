import { requireSection } from "@/lib/session";
import Link from "next/link";
import { CampaignForm } from "@/components/campaign-form";
import { PageHeader } from "@/components/ui";

export default async function NovaCampanha() {
  await requireSection("/admin/campanhas/novo");
  return (
    <>
      <Link href="/admin/campanhas" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Campanhas</Link>
      <PageHeader title="Nova campanha" />
      <CampaignForm />
    </>
  );
}
