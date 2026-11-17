import Link from "next/link";
import { CampaignForm } from "@/components/campaign-form";
import { PageHeader } from "@/components/ui";

export default function NovaCampanha() {
  return (
    <>
      <Link href="/admin/campanhas" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Campanhas</Link>
      <PageHeader title="Nova campanha" />
      <CampaignForm />
    </>
  );
}
