import { CorretoresView } from "@/components/admin/corretores-view";
import { getBrokerRoster } from "@/lib/data";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Corretores · Admin" };

export default async function Corretores() {
  await requireSection("/admin/corretores");
  return <CorretoresView roster={await getBrokerRoster()} />;
}
