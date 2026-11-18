"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOut } from "@/components/sign-out";

const items = [
  { href: "/portal", label: "Minhas metas" },
  { href: "/portal/catalogo", label: "Prêmios" },
  { href: "/portal/pedidos", label: "Pedidos e pontos" },
  { href: "/portal/como-funciona", label: "Como funciona" },
];

export function PortalNav({ name, levelName }: { name: string; levelName: string }) {
  const path = usePathname();
  const active = (href: string) => (href === "/portal" ? path === href : path.startsWith(href));

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-bg/40 p-4 md:flex">
        <div className="px-1 pb-6 pt-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-full rounded-md" />
          <div className="mt-3 px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">Portal do parceiro</div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className={`rounded-lg px-3 py-2 text-sm font-medium transition ${active(i.href) ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-2 hover:text-ink"}`}>
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="rounded-xl border border-line p-3">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-full bg-brand-soft text-xs font-bold">{name.split(" ").map((p) => p[0]).slice(0, 2).join("")}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold leading-tight">{name}</div>
            <div className="text-[11px] uppercase text-muted">Corretor · {levelName}</div>
          </div>
        </div>
        <Link href="/portal/conta" className="mt-2 block w-full rounded-lg border border-line py-1.5 text-center text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink">Minha conta</Link>
        <ThemeToggle className="mt-2 w-full rounded-lg border border-line py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink" />
        <SignOut className="mt-2 w-full rounded-lg border border-line py-1.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink" />
        </div>
      </aside>

      {/* Celular */}
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/80 px-4 py-3 backdrop-blur md:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim" className="h-8 w-auto rounded" />
        <span className="flex items-center gap-3 text-xs text-muted"><Link href="/portal/conta" className="underline-offset-2 hover:underline">{name.split(" ")[0]}</Link> · {levelName}<ThemeToggle className="rounded-md border border-line px-2 py-1 font-semibold" /><SignOut className="rounded-md border border-line px-2 py-1 font-semibold" /></span>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-line bg-bg/90 backdrop-blur md:hidden">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={`px-1 py-3 text-center text-[11px] font-semibold ${active(i.href) ? "text-brand" : "text-muted"}`}>
            {i.label}
          </Link>
        ))}
      </nav>
    </>
  );
}