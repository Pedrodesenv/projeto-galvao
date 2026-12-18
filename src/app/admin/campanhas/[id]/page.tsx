import { requireSection } from "@/lib/session";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CampaignForm } from "@/components/campaign-form";
import { PageHeader } from "@/components/ui";
import { getCampaignById } from "@/lib/data";

export default async function EditarCampanha({ params }: PageProps<"/admin/campanhas/[id]">) {
  await requireSection("/admin/campanhas");
  const { id } = await params;
  const campaign = await getCampaignById(id);
  if (!campaign) notFound();
  return (
    <>
      <Link href="/admin/campanhas" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Campanhas</Link>
      <PageHeader title="Editar campanha" subtitle={campaign.name} />
      <CampaignForm campaign={campaign} />
    </>
  );
}
