import { notFound } from "next/navigation";
import { RedeemConfirm } from "@/components/redeem-flow";
import { getCatalog } from "@/lib/conexao";

export const metadata = { title: "Confirmar resgate · Wishlist GA" };

export default async function ConfirmarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = (await getCatalog()).find((i) => i.id === id);
  if (!item) notFound();
  return <RedeemConfirm item={item} />;
}
