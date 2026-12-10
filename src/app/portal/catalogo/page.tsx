import { WishlistGrid } from "@/components/wishlist-grid";
import { ME, getCatalog } from "@/lib/conexao";
import { getTier } from "@/lib/tier";

export const metadata = { title: "Wishlist GA · Conexão GA" };

export default async function CatalogoPage() {
  const [items, tier] = await Promise.all([getCatalog(), getTier()]);
  return <WishlistGrid items={items} balance={ME.balance} tier={tier} />;
}