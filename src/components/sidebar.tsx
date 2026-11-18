"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOut } from "@/components/sign-out";
import { adminGroups as groups } from "@/components/admin-nav-data";

export function Sidebar({ pending, name, roleLabel }: { pending: number; name: string; roleLabel: string }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-bg/40 p-4 md:flex">
      <div className="px-1 pb-6 pt-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-full rounded-md" />
        <div className="mt-3 px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Painel administrativo</div>
      </div>
      <nav className="flex flex-1 flex-col gap-6">
        {groups.map((g) => (
          <div key={g.title}>
            <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{g.title}</div>
            {g.items.map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active(i.href) ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {i.label}
                {i.href === "/admin/pedidos" && pending > 0 && (
                  <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-on-brand">{pending}</span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="rounded-xl border border-line p-3">
        <div className="flex items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand">{name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold leading-tight">{name}</div>
            <div className="text-[11px] uppercase text-muted">{roleLabel}</div>
          </div>
        </div>
        <Link href="/admin/conta" className="mt-3 block w-full rounded-lg border border-line py-1.5 text-center text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink">Minha conta</Link>
        <ThemeToggle className="mt-2 w-full rounded-lg border border-line py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink" />
        <SignOut className="mt-2 w-full rounded-lg border border-line py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink" />
      </div>
      </aside>
  );
}