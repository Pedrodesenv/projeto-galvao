import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
import { getCatalog } from "@/lib/conexao";

export const metadata = { title: "Item · Wishlist GA" };

export default async function ProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = (await getCatalog()).find((i) => i.id === id);
  if (!item) notFound();
  return <ProductDetail item={item} />;
}
