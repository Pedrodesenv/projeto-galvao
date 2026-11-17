import { Suspense } from "react";
import { Sidebar } from "@/components/sidebar";
import { AdminMobileNav } from "@/components/admin-mobile-nav";
import { getRequests } from "@/lib/data";
import { requireStaff } from "@/lib/session";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Carregando…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const pending = (await getRequests()).filter((r) => r.status === "novo").length;
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <AdminMobileNav pending={pending} />
      <Suspense fallback={<aside className="hidden w-64 shrink-0 border-r border-line md:block" />}>
        <Sidebar pending={pending} name={user.name} roleLabel={user.role === "admin" ? "Administrador" : "Comercial"} />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 md:px-10">
        <Suspense fallback={<div className="text-sm text-muted">Carregando…</div>}>{children}</Suspense>
      </main>
    </div>
  );
}
