"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SignOut } from "@/components/sign-out";
import { adminGroups, PENDING_HREF } from "@/components/admin-nav-data";
import { canAccess } from "@/lib/access";

/** Menu do painel no celular: barra no topo com botão que abre a lista completa. */
export function AdminMobileNav({ pending, role }: { pending: number; role: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const groups = adminGroups.map((g) => ({ ...g, items: g.items.filter((i) => canAccess(role, i.href)) })).filter((g) => g.items.length > 0);
  const active = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));

  return (
    <div className="md:hidden">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim" className="h-8 w-auto rounded" />
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Abrir menu" className="btn-ghost">
          {open ? "Fechar" : "Menu"}
          {!open && pending > 0 && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-on-brand">{pending}</span>}
        </button>
      </header>
      {open && (
        <nav className="fixed inset-x-0 bottom-0 top-[57px] z-20 overflow-y-auto bg-bg/95 p-4 backdrop-blur">
          {groups.map((g) => (
            <div key={g.title} className="mb-5">
              <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{g.title}</div>
              {g.items.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium ${active(i.href) ? "bg-brand-soft text-brand" : "text-muted"}`}
                >
                  {i.label}
                  {i.href === PENDING_HREF && pending > 0 && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-on-brand">{pending}</span>}
                </Link>
              ))}
            </div>
          ))}
          <ThemeToggle className="mb-2 block w-full rounded-lg border border-line py-3 text-center text-sm font-semibold text-muted" />
          <Link href="/admin/conta" onClick={() => setOpen(false)} className="mb-2 block rounded-lg border border-line py-3 text-center text-sm font-semibold text-muted">Minha conta</Link>
          <SignOut className="w-full rounded-lg border border-line py-3 text-sm font-semibold text-muted" />
        </nav>
      )}
    </div>
  );
}
