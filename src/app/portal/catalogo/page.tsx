import { WishlistGrid } from "@/components/wishlist-grid";
import { ME, getCatalog } from "@/lib/conexao";

export const metadata = { title: "Wishlist GA · Conexão GA" };

export default async function CatalogoPage() {
  const items = await getCatalog();
  return <WishlistGrid items={items} balance={ME.balance} />;
}