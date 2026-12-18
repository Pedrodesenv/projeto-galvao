"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortal } from "@/components/portal-state";

/** Trilha "GRUPO / Página". Telas de lista mostram só o grupo; telas de detalhe mostram também a página. */
const CRUMBS: [string, string[]][] = [
  ["/portal/comunicados", ["Comunidade"]],
  ["/portal/catalogo/sucesso", ["Wishlist GA"]],
  ["/portal/catalogo/", ["Wishlist GA", "Detalhes do item"]],
  ["/portal/catalogo", ["Wishlist GA"]],
  ["/portal/extrato", ["Pontos", "Extrato de pontos"]],
  ["/portal/resgates", ["Pontos", "Meus resgates"]],
  ["/portal/agenda", ["Comunidade"]],
  ["/portal/empreendimentos", ["Vendas"]],
  ["/portal/ranking", ["Comunidade"]],
  ["/portal/regulamento", ["Programa"]],
  ["/portal/bem-vindo", ["Conexão GA"]],
  ["/portal/conta", ["Minha conta"]],
  ["/portal", ["Conexão GA", "Início"]],
];

export function PortalTopbar() {
  const path = usePathname();
  const { unread, balance, haus } = usePortal();
  let crumbs = CRUMBS.find(([p]) => path.startsWith(p))?.[1] ?? ["Conexão GA"];
  if (path.endsWith("/confirmar")) crumbs = ["Wishlist GA", "Confirmar resgate"];

  return (
    <div className="sticky top-0 z-10 hidden items-center gap-4 border-b border-line bg-bg/85 px-10 py-4 backdrop-blur md:flex">
      <nav aria-label="Você está em" className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
        {crumbs.map((c, i) => (
          <span key={c} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className="text-brand">/</span>}
            <span className={i === crumbs.length - 1 && crumbs.length > 1 ? "text-ink" : undefined}>{c}</span>
          </span>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <Link
          href="/portal/comunicados"
          aria-label={unread > 0 ? `Comunicados: ${unread} não lidos` : "Comunicados"}
          className="relative grid size-10 place-items-center rounded-full border border-line bg-surface text-ink"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8a6 6 0 1 0-12 0c0 7-2.5 7-2.5 9h17C20.5 15 18 15 18 8z" />
            <path d="M10.5 21h3" />
          </svg>
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid size-[17px] place-items-center rounded-full bg-brand text-[10px] font-semibold text-on-brand">
              {unread}
            </span>
          )}
        </Link>

        <Link href="/portal/extrato" className="flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-2 text-sm">
          <span className="size-1.5 rounded-full bg-brand" />
          {haus ? (
            <>
              <b className="font-medium">{balance.toLocaleString("pt-BR")} pts</b>
              <span className="text-xs font-light text-muted">disponíveis</span>
            </>
          ) : (
            <>
              <b className="font-medium">Parceiro GA</b>
              <span className="text-xs font-light text-muted">primeira venda libera pontos</span>
            </>
          )}
        </Link>
      </div>
    </div>
  );
}
