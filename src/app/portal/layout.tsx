import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { getCurrentBroker, getLevels, levelFor } from "@/lib/data";

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Carregando…</div>}>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}

async function PortalShell({ children }: { children: React.ReactNode }) {
  const [broker, levels] = await Promise.all([getCurrentBroker(), getLevels()]);
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Suspense fallback={<aside className="hidden w-64 shrink-0 border-r border-line md:block" />}>
        <PortalNav name={broker.name} levelName={levelFor(broker.salesInWindow, levels).name} />
      </Suspense>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-24 md:px-10 md:py-8 md:pb-8">
        <Suspense fallback={<div className="text-sm text-muted">Carregando…</div>}>{children}</Suspense>
      </main>
    </div>
  );
}
