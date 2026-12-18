"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOut } from "@/components/sign-out";
import { adminGroups, PENDING_HREF } from "@/components/admin-nav-data";
import { canAccess } from "@/lib/access";

/** Menu do admin no mesmo padrão do portal: fundo quase preto, itens retos e fonte fina. */
export function Sidebar({ pending, name, roleLabel, role }: { pending: number; name: string; roleLabel: string; role: string }) {
  const path = usePathname();
  const groups = adminGroups.map((g) => ({ ...g, items: g.items.filter((i) => canAccess(role, i.href)) })).filter((g) => g.items.length > 0);
  const active = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  const btn = "mt-2 w-full border border-side-line py-1.5 text-xs font-medium text-side-muted transition hover:bg-side-hover hover:text-side-ink";

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto bg-side md:flex">
      <div className="px-5 pb-4 pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-[150px]" />
      </div>
      <div className="mx-5 border-t border-side-line pt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-brand">
        Painel administrativo
      </div>

      <nav className="flex-1 px-2 pb-4 pt-2">
        {groups.map((g) => (
          <div key={g.title} className="mt-4">
            <div className="px-3 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-side-muted/60">{g.title}</div>
            {g.items.map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={`flex items-center justify-between border-l-2 px-3 py-2.5 text-[13px] transition ${
                  active(i.href)
                    ? "border-side-ink bg-side-hover font-semibold text-side-ink"
                    : "border-transparent font-light text-side-muted hover:bg-side-hover hover:text-side-ink"
                }`}
              >
                {i.label}
                {i.href === PENDING_HREF && pending > 0 && (
                  <span className="grid size-[17px] place-items-center rounded-full bg-brand text-[10px] font-semibold text-on-brand">{pending}</span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="border-t border-side-line px-4 pb-5 pt-4">
        <Link href="/admin/conta" className="flex items-center gap-3 transition hover:opacity-90">
          <div className="grid size-9 shrink-0 place-items-center rounded-full border border-side-line text-[11px] text-side-ink">{initials}</div>
          <div className="min-w-0">
            <div className="truncate text-[13px] text-side-ink">{name}</div>
            <div className="text-[11px] font-light text-side-muted">{roleLabel}</div>
          </div>
        </Link>
        <ThemeToggle className={`${btn} mt-4`} />
        <SignOut className={btn} />
      </div>
    </aside>
  );
}