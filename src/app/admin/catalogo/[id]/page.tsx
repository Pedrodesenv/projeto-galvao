import { requireSection } from "@/lib/session";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RewardForm } from "@/components/reward-form";
import { PageHeader } from "@/components/ui";
import { getCampaigns, getLevels, getReward } from "@/lib/data";

export default async function EditarPremio({ params }: PageProps<"/admin/catalogo/[id]">) {
  await requireSection("/admin/catalogo");
  const { id } = await params;
  const reward = await getReward(id);
  if (!reward) notFound();
  const [levels, campaigns] = await Promise.all([getLevels(), getCampaigns()]);
  return (
    <>
      <Link href="/admin/catalogo" className="mb-4 inline-block text-sm text-muted hover:text-ink">← Catálogo</Link>
      <PageHeader title="Editar prêmio" subtitle={reward.name} />
      <RewardForm reward={reward} levels={levels} campaigns={campaigns} />
    </>
  );
}
