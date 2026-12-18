import { Suspense } from "react";
import { AdminSideNav } from "@/components/admin/admin-shell-nav";
import { SignOut } from "@/components/sign-out";
import { getPendingSignups } from "@/lib/data";
import { DEMO_COUNTS } from "@/lib/admin-demo";
import { ROLE_LABEL, type StaffRole } from "@/lib/access";
import { requireStaffView } from "@/lib/session";
import { ViewAs } from "@/components/admin/view-as";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Carregando…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const user = await requireStaffView();
  const signups = user.role === "marketing" ? 0 : await getPendingSignups();
  const badges = {
    "/admin/corretores": signups,
    "/admin/vendas": DEMO_COUNTS.vendas,
    "/admin/resgates": DEMO_COUNTS.resgates,
    "/admin/agenda": DEMO_COUNTS.eventos,
  };
  return (
    <div className="min-h-screen bg-bg font-sans text-ink">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-side px-5 py-3 text-side-ink md:px-7">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Galvão Amorim Construtora" className="block h-auto w-[124px]" />
          <div className="border-l border-side-line pl-4 text-[10px] tracking-[0.3em] text-brand">PAINEL CONEXÃO GA</div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {user.realRole === "admin" && <ViewAs current={user.role} />}
                    {/* No celular o menu lateral vira faixa, então o Sair fica aqui. */}
          <SignOut to="/equipe" className="min-h-[34px] border border-side-line px-3 text-xs font-bold text-side-ink/85 transition hover:bg-side-hover md:hidden" />
        </div>
      </header>
      <div className="flex min-h-[calc(100vh-64px)] flex-col md:flex-row">
        <AdminSideNav role={user.role} name={user.name} roleLabel={ROLE_LABEL[user.realRole as StaffRole]} badges={badges} />
        <main className="flex w-full min-w-0 max-w-[1240px] flex-1 flex-col gap-5 px-4 pb-16 pt-5 md:px-8 md:pt-7">
          <Suspense fallback={<div className="text-sm text-muted">Carregando…</div>}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
