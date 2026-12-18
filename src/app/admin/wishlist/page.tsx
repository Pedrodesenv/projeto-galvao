import { WishlistAdmin } from "@/components/admin/wishlist-admin";
import { getCatalog } from "@/lib/conexao";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Wishlist GA · Admin" };

export default async function Page() {
  await requireSection("/admin/wishlist");
  return <WishlistAdmin initial={await getCatalog()} />;
}
