"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU, canAccess } from "@/lib/access";
import { SignOut } from "@/components/sign-out";

/** Menu lateral branco do painel (protótipo "Painel GA"). No celular vira uma faixa rolável no topo. */
export function AdminSideNav({ role, name, roleLabel, badges }: { role: string; name: string; roleLabel: string; badges: Record<string, number> }) {
  const path = usePathname();
  const items = MENU.filter((m) => canAccess(role, m.href));
  const active = (h: string) => (h === "/admin" ? path === h : path === h || path.startsWith(`${h}/`));
  return (
    <nav aria-label="Seções do painel" className="flex shrink-0 gap-0.5 overflow-x-auto border-b border-line bg-surface px-3 py-2 md:w-[248px] md:flex-col md:overflow-visible md:border-b-0 md:border-r md:py-5">
      {items.map((m) => {
        const on = active(m.href);
        const n = badges[m.href] ?? 0;
        return (
          <Link key={m.href} href={m.href} aria-current={on ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap px-3 text-sm transition hover:bg-surface-2 ${on ? "bg-brand-soft font-bold text-ink shadow-[inset_3px_0_0_var(--color-brand)]" : "font-medium text-ink/80"}`}>
            <span className="flex-1">{m.label}</span>
            {n > 0 && <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-on-brand">{n}</span>}
          </Link>
        );
      })}
      <div className="mt-auto hidden border-t border-surface-2 px-3 pb-1 pt-4 text-xs leading-normal text-muted md:block">
        Conectado como<br /><strong className="text-ink">{name}</strong>
        <div>{roleLabel}</div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <Link href="/admin/conta" className="underline underline-offset-2">Minha conta</Link>
          <SignOut to="/equipe" className="min-h-9 border border-ink px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-ink transition hover:bg-surface-2" />
        </div>
      </div>
    </nav>
  );
}
