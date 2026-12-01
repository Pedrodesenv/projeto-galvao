"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { NOTICE_KINDS, NOTICE_LABEL, formatDate, type Notice, type NoticeKind } from "@/lib/conexao";

export function ComunicadosList({ notices }: { notices: Notice[] }) {
  const [items, setItems] = useState(notices);
  const [filter, setFilter] = useState<NoticeKind | "todos">("todos");

  const shown = useMemo(
    () => (filter === "todos" ? items : items.filter((n) => n.kind === filter)),
    [items, filter],
  );

  const markRead = (id: string) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAll = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  const unread = items.filter((n) => !n.read).length;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="h-page mb-2">Comunicados</h1>
          <p className="max-w-[62ch] text-sm font-light text-muted">
            Avisos, novidades e notificações do Conexão GA. Os mesmos comunicados também chegam pela
            Comunidade no WhatsApp.
          </p>
        </div>
        <button type="button" onClick={markAll} disabled={unread === 0} className="btn-ghost shrink-0 text-xs uppercase tracking-wider disabled:opacity-40">
          Marcar todos como lidos
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("todos")} className={`chip ${filter === "todos" ? "chip-on" : ""}`}>
          Todos
        </button>
        {NOTICE_KINDS.map((k) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`chip ${filter === k ? "chip-on" : ""}`}>
            {NOTICE_LABEL[k]}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="card p-10 text-center text-sm font-light text-muted">
          Nenhum comunicado nesta categoria.
        </div>
      )}

      <div className="space-y-3.5">
        {shown.map((n) => (
          <article key={n.id} className={`card p-5 sm:p-6 ${n.read ? "" : "border-l-2 border-l-brand"}`}>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="kicker">{NOTICE_LABEL[n.kind]}</span>
              <span className="text-xs font-light text-muted">{formatDate(n.date)}</span>
              {!n.read && (
                <span className="rounded-full border border-line px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider">
                  Novo
                </span>
              )}
            </div>

            <h2 className="mt-2 text-base font-medium">{n.title}</h2>
            <p className="mt-1.5 max-w-[84ch] text-sm font-light text-muted">{n.body}</p>

            <div className="mt-4 flex flex-wrap items-center gap-5">
              {n.ctaHref && (
                <Link href={n.ctaHref} className="btn-ghost text-xs uppercase tracking-wider">
                  {n.ctaLabel}
                </Link>
              )}
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markRead(n.id)}
                  className="border-b border-line text-xs font-light text-muted transition hover:border-ink hover:text-ink"
                >
                  Marcar como lido
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}