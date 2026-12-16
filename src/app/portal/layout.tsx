import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { PortalTopbar } from "@/components/portal-topbar";
import { ME, getPointsSummary } from "@/lib/conexao";
import { getCurrentBroker } from "@/lib/data";
import { getSessionUser } from "@/lib/session";
import { getTier, unreadCount } from "@/lib/tier";

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Carregando…</div>}>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}

async function PortalShell({ children }: { children: React.ReactNode }) {
  await getCurrentBroker(); // garante que só corretor logado entra no portal
  const [tier, user] = await Promise.all([getTier(), getSessionUser()]);
  const [unread, sum] = await Promise.all([unreadCount(tier), getPointsSummary()]);
  const name = user?.name || ME.name;

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Suspense fallback={<aside className="hidden w-64 shrink-0 border-r border-line md:block" />}>
        <PortalNav name={name} tier={tier} unread={unread} />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <PortalTopbar tier={tier} unread={unread} balance={sum.available} />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 md:px-10 md:py-8 md:pb-8">
          <Suspense fallback={<div className="text-sm text-muted">Carregando…</div>}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}