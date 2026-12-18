"use client";

import { usePortal } from "@/components/portal-state";

const ICONS: Record<string, React.ReactNode> = {
  "Book digital": <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 21V5" /></>,
  "Tabela de vendas": <><rect x="3" y="4" width="18" height="16" rx="1" /><path d="M3 10h18M9 4v16" /></>,
  Plantas: <><rect x="3" y="3" width="18" height="18" rx="1" /><path d="M3 12h8v9M11 3v5M15 12h6" /></>,
  "Material de divulgação": <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="M3 15l5-4 4 3 3-2 6 4" /><circle cx="16" cy="9" r="1.5" /></>,
};

/** Botão de download de material. O link real entra quando os arquivos forem enviados ao portal. */
export function MaterialButton({ label }: { label: string }) {
  const { say } = usePortal();
  return (
    <button type="button" onClick={() => say("Na versão final, o arquivo é baixado aqui.")}
      className="flex min-h-[52px] items-center gap-3 border border-ink px-4 py-2.5 text-left text-xs font-bold uppercase leading-snug tracking-[0.08em] transition hover:bg-surface-2">
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>{ICONS[label]}</svg>
      <span>{label}</span>
    </button>
  );
}
