import { WishlistGrid } from "@/components/wishlist-grid";
import { getCatalog } from "@/lib/conexao";

export const metadata = { title: "Wishlist GA · Conexão GA" };

export default async function CatalogoPage() {
  return <WishlistGrid items={await getCatalog()} />;
}
