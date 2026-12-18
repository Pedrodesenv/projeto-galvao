"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { NOTICE_KINDS, NOTICE_LABEL, formatDate, type NoticeKind } from "@/lib/conexao";
import { NoticeThumb } from "@/components/notice-thumb";
import { usePortal } from "@/components/portal-state";

export function ComunicadosList() {
  const { notices, unread, markRead, markAllRead } = usePortal();
  const [filter, setFilter] = useState<NoticeKind | "todos">("todos");
  const shown = useMemo(() => (filter === "todos" ? notices : notices.filter((n) => n.kind === filter)), [notices, filter]);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[62ch]">
          <h1 className="h-page mb-2.5">Comunicados</h1>
          <p className="text-[15px] font-light leading-relaxed text-muted">Aqui você fica por dentro de tudo o que está acontecendo na Galvão Amorim.</p>
        </div>
        <button type="button" onClick={markAllRead} disabled={unread === 0} className="btn-ghost disabled:cursor-default disabled:opacity-40">
          Marcar todos como lidos
        </button>
      </div>

      <div role="group" aria-label="Tipo de comunicado" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button type="button" onClick={() => setFilter("todos")} className={`chip shrink-0 ${filter === "todos" ? "chip-on" : ""}`}>Todos</button>
        {NOTICE_KINDS.map((k) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`chip shrink-0 ${filter === k ? "chip-on" : ""}`}>{NOTICE_LABEL[k]}</button>
        ))}
      </div>

      {shown.length === 0 && <div className="card p-10 text-center text-sm font-light text-muted">Nenhum comunicado nesta categoria.</div>}

      <div className="flex flex-col gap-3">
        {shown.map((n) => (
          <article key={n.id} className={`card px-5 py-5 md:px-6 ${n.read ? "bg-surface-2/40" : "border-brand/40"}`}>
            <div className="flex items-start gap-3.5">
              <NoticeThumb kind={n.kind} unread={!n.read} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="kicker text-brand">{NOTICE_LABEL[n.kind]}</span>
                  <span className="text-xs text-muted">{formatDate(n.date)}</span>
                  {!n.read && <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-brand">Novo</span>}
                </div>
                <h2 className="mt-1.5 text-[17px] font-semibold leading-snug">{n.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">{n.body}</p>
                <div className="mt-3.5 flex flex-wrap items-center gap-4">
                  {n.ctaHref && (
                    <Link href={n.ctaHref} onClick={() => markRead(n.id)} className="btn-ghost">{n.ctaLabel}</Link>
                  )}
                  {!n.read && (
                    <button type="button" onClick={() => markRead(n.id)} className="min-h-11 text-[13px] font-semibold text-brand underline underline-offset-[3px]">Marcar como lido</button>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
