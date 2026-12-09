import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { WishlistAdmin } from "@/components/admin/wishlist-admin";
import { getCatalog } from "@/lib/conexao";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Wishlist GA · Admin" };

export default async function Page() {
  await requireStaff();
  const items = await getCatalog();
  return (
    <>
      <AdminHeader title="Wishlist GA" subtitle="Itens do catálogo de premiações e a pontuação de cada um." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Itens no catálogo" value={items.length} />
        <Stat label="Marcas" value={new Set(items.map((i) => i.brand)).size} />
        <Stat label="Menor pontuação" value={Math.min(...items.map((i) => i.points)).toLocaleString("pt-BR")} />
        <Stat label="Maior pontuação" value={Math.max(...items.map((i) => i.points)).toLocaleString("pt-BR")} />
      </div>
      <WishlistAdmin initial={items} />
    </>
  );
}