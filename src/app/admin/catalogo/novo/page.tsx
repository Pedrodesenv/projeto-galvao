import { requireSection } from "@/lib/session";
import Link from "next/link";
import { RewardForm } from "@/components/reward-form";
import { PageHeader } from "@/components/ui";
import { getCampaigns, getLevels } from "@/lib/data";

export default async function NovoPremio() {
  await requireSection("/admin/catalogo/novo");
  const [levels, campaigns] = await Promise.all([getLevels(), getCampaigns()]);
  return (
    <>
      <Link href="/admin/catalogo" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Catálogo</Link>
      <PageHeader title="Novo prêmio" />
      <RewardForm levels={levels} campaigns={campaigns} />
    </>
  );
}
