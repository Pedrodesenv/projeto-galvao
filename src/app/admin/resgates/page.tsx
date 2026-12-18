import { ResgatesAdmin } from "@/components/admin/resgates-admin";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Resgates · Admin" };

export default async function Page() {
  await requireSection("/admin/resgates");
  return <ResgatesAdmin />;
}
