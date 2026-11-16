import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <Router />
    </Suspense>
  );
}

async function Router(): Promise<React.ReactNode> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  redirect(user.role === "corretor" ? "/portal" : "/admin");
}
