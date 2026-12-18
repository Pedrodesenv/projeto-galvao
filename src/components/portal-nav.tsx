"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOut } from "@/components/sign-out";
import { TierSwitch } from "@/components/tier-switch";
import { usePortal } from "@/components/portal-state";
import { COMMUNITY_URL, TIER_LABEL, type Tier } from "@/lib/tier-shared";

type Item = { href: string; label: string; icon: keyof typeof ICONS; badge?: boolean };

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "Visão geral",
    items: [
      { href: "/portal", label: "Início", icon: "home" },
      { href: "/portal/comunicados", label: "Comunicados", icon: "bell", badge: true },
    ],
  },
  {
    title: "Recompensas",
    items: [
      { href: "/portal/catalogo", label: "Wishlist GA", icon: "heart" },
      { href: "/portal/extrato", label: "Extrato de pontos", icon: "list" },
      { href: "/portal/resgates", label: "Meus resgates", icon: "gift" },
    ],
  },
  {
    title: "Comunidade",
    items: [
      { href: "/portal/agenda", label: "Agenda & treinamentos", icon: "calendar" },
      { href: "/portal/empreendimentos", label: "Empreendimentos", icon: "building" },
      { href: "/portal/ranking", label: "Ranking", icon: "trophy" },
      { href: "/portal/regulamento", label: "Regulamento", icon: "doc" },
    ],
  },
];

const TABS: { href: string; label: string; icon: keyof typeof ICONS; badge?: boolean }[] = [
  { href: "/portal", label: "Início", icon: "home" },
  { href: "/portal/catalogo", label: "Wishlist", icon: "heart" },
  { href: "/portal/agenda", label: "Agenda", icon: "calendar" },
  { href: "/portal/comunicados", label: "Avisos", icon: "bell", badge: true },
];
const MORE = [
  { href: "/portal/extrato", label: "Extrato de pontos" },
  { href: "/portal/resgates", label: "Meus resgates" },
  { href: "/portal/empreendimentos", label: "Empreendimentos" },
  { href: "/portal/ranking", label: "Ranking" },
  { href: "/portal/regulamento", label: "Regulamento" },
  { href: "/portal/conta", label: "Minha conta" },
];

const ICONS = {
  home: <><path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /></>,
  bell: <><path d="M18 8a6 6 0 1 0-12 0c0 7-2.5 7-2.5 9h17C20.5 15 18 15 18 8z" /><path d="M10.5 21h3" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.8a4.1 4.1 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" />,
  list: <><rect x="5" y="3" width="14" height="18" rx="1.6" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  gift: <><path d="M4 9h16v12H4z" /><path d="M2 5.5h20V9H2z" /><path d="M12 5.5V21" /><path d="M12 5.5S9.8 2.5 8 3.7 9.9 5.5 12 5.5zM12 5.5s2.2-3 4-1.8S14.1 5.5 12 5.5z" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="1.6" /><path d="M3.5 9.5h17M8.5 3v4M15.5 3v4" /></>,
  building: <><path d="M3 21h18" /><path d="M5 21V6l7-3v18" /><path d="M12 10h7v11" /><path d="M8 9h1M8 13h1M15 14h1" /></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4.5v1A3 3 0 0 0 7 10M17 6h2.5v1A3 3 0 0 1 17 10" /><path d="M12 14v4M9 20h6" /></>,
  doc: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></>,
} as const;

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 shrink-0 opacity-85" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name]}
    </svg>
  );
}

export function PortalNav({ name, tier }: { name: string; tier: Tier }) {
  const { unread, balance, haus } = usePortal();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/portal" ? path === href || path.startsWith("/portal/bem-vindo") : path.startsWith(href));
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  const link = (i: Item, onClick?: () => void) => (
    <Link
      key={i.href}
      href={i.href}
      onClick={onClick}
      className={`flex items-center gap-3 border-l-2 px-3 py-3 text-[13px] transition ${
        isActive(i.href)
          ? "border-side-ink bg-side-hover font-semibold text-side-ink"
          : "border-transparent font-light text-side-muted hover:bg-side-hover hover:text-side-ink"
      }`}
    >
      <Icon name={i.icon} />
      <span className="min-w-0 flex-1">{i.label}</span>
      {i.badge && unread > 0 && (
        <span className="grid size-[17px] shrink-0 place-items-center rounded-full bg-brand px-1 text-[10px] font-semibold text-on-brand">
          {unread}
        </span>
      )}
    </Link>
  );

  const identity = (onClick?: () => void) => (
    <div className="border-t border-side-line px-4 pb-5 pt-4">
      <TierSwitch tier={tier} />

      <a
        href={COMMUNITY_URL}
        target="_blank"
        rel="noreferrer"
        className="mt-3 flex items-center gap-2.5 rounded-lg border border-side-line px-3 py-2.5 text-xs font-medium text-side-muted transition hover:bg-side-hover hover:text-side-ink"
      >
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 20l1.2-3.6A8 8 0 1 1 8.6 19z" />
        </svg>
        Comunidade no WhatsApp
      </a>

      <Link
        href="/portal/conta"
        onClick={onClick}
        className="mt-4 flex items-center gap-3 rounded-lg transition hover:bg-side-hover"
      >
        <div className="grid size-9 shrink-0 place-items-center rounded-full border border-side-line text-[11px] text-side-ink">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="truncate text-[13px] text-side-ink">{name}</div>
          <div className="text-[11px] font-light text-side-muted">{TIER_LABEL[tier]}</div>
        </div>
      </Link>
      <ThemeToggle className="mt-3 w-full rounded-lg border border-side-line py-1.5 text-xs font-medium text-side-muted transition hover:bg-side-hover hover:text-side-ink" />
      <SignOut className="mt-2 w-full rounded-lg border border-side-line py-1.5 text-xs font-medium text-side-muted transition hover:bg-side-hover hover:text-side-ink" />
    </div>
  );

  return (
    <>
      {/* ---------- Desktop ---------- */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto bg-side md:flex">
        <div className="px-5 pb-4 pt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-[150px]" />
        </div>
        <div className="mx-5 border-t border-side-line pt-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-brand">
          Conexão GA
        </div>

        <nav className="flex-1 space-y-0.5 px-2 pt-5">
          {GROUPS.map((g) => (
            <div key={g.title} className="space-y-0.5">
              {g.items.map((i) => link(i))}
            </div>
          ))}
        </nav>

        {identity()}
      </aside>

      {/* ---------- Celular: topo ---------- */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-side px-4 py-2.5 text-side-ink md:hidden">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Galvão Amorim Construtora" className="h-7 w-auto" />
          <div className="border-l border-side-line pl-3 text-[8px] font-semibold uppercase leading-tight tracking-[0.28em] text-brand">Conexão<br />GA</div>
        </div>
        <Link href="/portal/extrato" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-side-line px-3.5 text-[13px] font-semibold">
          <span className="size-1.5 rounded-full bg-brand" />
          {haus ? `${balance.toLocaleString("pt-BR")} pts` : "Parceiro GA"}
        </Link>
      </header>

      {/* ---------- Celular: barra inferior ---------- */}
      <nav aria-label="Menu" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-side-line bg-side px-1 pb-2.5 pt-1.5 text-side-ink md:hidden">
        {TABS.map((t) => {
          const on = t.href === "/portal" ? path === "/portal" || path.startsWith("/portal/bem-vindo") : path.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} aria-label={t.badge && unread > 0 ? `${t.label}: ${unread} não lidos` : t.label}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[11px] ${on ? "font-bold text-side-ink" : "font-medium text-side-muted"}`}>
              <span className="relative inline-flex">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[t.icon]}</svg>
                {t.badge && unread > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 grid min-w-[17px] place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-on-brand">{unread}</span>
                )}
              </span>
              {t.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => setOpen(true)} aria-label="Mais opções"
          className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[11px] ${open || MORE.some((m) => path.startsWith(m.href)) ? "font-bold" : "font-medium text-side-muted"}`}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          Mais
        </button>
      </nav>

      {/* ---------- Celular: "Mais" ---------- */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Fechar menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/50" />
          <div role="dialog" aria-label="Mais opções" className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col overflow-y-auto rounded-t-2xl bg-bg px-4 pb-8 pt-3">
            <div aria-hidden className="mb-3.5 h-1 w-10 self-center rounded-full bg-line" />
            <div className="flex items-center gap-3 border-b border-line px-1 pb-4">
              <div className="grid size-10 place-items-center rounded-full border border-brand text-[13px] font-semibold text-brand">{initials}</div>
              <div className="flex-1">
                <div className="text-[15px] font-semibold">{name}</div>
                <div className="text-xs text-muted">{haus ? `${TIER_LABEL[tier]} · ${balance.toLocaleString("pt-BR")} pts` : TIER_LABEL[tier]}</div>
              </div>
            </div>
            <div className="border-b border-line px-1 py-3.5">
              <TierSwitch tier={tier} light />
            </div>
            {MORE.map((m) => (
              <Link key={m.href} href={m.href} onClick={() => setOpen(false)}
                className="flex min-h-[52px] items-center justify-between border-b border-line px-1 text-[15px] font-medium">
                {m.label}
                <svg viewBox="0 0 24 24" className="size-4 text-muted" fill="none" stroke="currentColor" strokeWidth={1.6}><path d="M9 6l6 6-6 6" /></svg>
              </Link>
            ))}
            <a href={COMMUNITY_URL} target="_blank" rel="noreferrer" className="flex min-h-[52px] items-center justify-between border-b border-line px-1 text-[15px] font-medium">
              Comunidade no WhatsApp
              <svg viewBox="0 0 24 24" className="size-4 text-muted" fill="none" stroke="currentColor" strokeWidth={1.6}><path d="M9 6l6 6-6 6" /></svg>
            </a>
            <ThemeToggle className="mt-2 min-h-[48px] w-full border border-line px-1 text-left text-[15px] font-medium" />
            <SignOut className="min-h-[52px] w-full px-1 text-left text-[15px] font-semibold text-brand" />
          </div>
        </div>
      )}
    </>
  );
}
