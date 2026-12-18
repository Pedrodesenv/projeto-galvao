import { Suspense } from "react";
import { PortalNav } from "@/components/portal-nav";
import { PortalStateProvider } from "@/components/portal-state";
import { PortalTopbar } from "@/components/portal-topbar";
import { getEvents, getPointsSummary, getRedemptions, getStatement } from "@/lib/conexao";
import { getCurrentBroker } from "@/lib/data";
import { getTier, visibleNotices } from "@/lib/tier";

/** Itens que começam na wishlist do corretor (ids do catálogo). */
const INITIAL_FAVS = ["rimowa-classic", "macbook-air"];

export default function PortalLayout({ children }: LayoutProps<"/portal">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Carregando…</div>}>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}

async function PortalShell({ children }: { children: React.ReactNode }) {
  const broker = await getCurrentBroker(); // garante que só corretor logado entra no portal
  const tier = await getTier();
  const [notices, events, moves, orders, sum] = await Promise.all([
    visibleNotices(tier), getEvents(), getStatement(), getRedemptions(), getPointsSummary(),
  ]);

  return (
    // key={tier}: ao trocar entre Parceiro GA e Haus (demonstração), o estado recomeça do zero.
    <PortalStateProvider
      key={tier}
      initial={{
        tier, name: broker.name, balance: sum.available, pending: sum.pending, redeemed: sum.redeemed, moves, orders, notices,
        events: events.filter((e) => tier === "haus" || !e.inviteOnly), favs: INITIAL_FAVS,
      }}
    >
      <div className="flex min-h-screen flex-col md:flex-row">
        <Suspense fallback={<aside className="hidden w-64 shrink-0 border-r border-line md:block" />}>
          <PortalNav name={broker.name} tier={tier} />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col">
          <PortalTopbar />
          <main className="w-full max-w-[1280px] flex-1 px-4 py-6 pb-28 md:px-10 md:py-8 md:pb-16">
            <Suspense fallback={<div className="text-sm text-muted">Carregando…</div>}>{children}</Suspense>
          </main>
        </div>
      </div>
    </PortalStateProvider>
  );
}
