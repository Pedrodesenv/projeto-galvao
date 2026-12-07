"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EVENT_KINDS, EVENT_LABEL, dateParts, type EventKind, type PortalEvent } from "@/lib/conexao";

export function AgendaList({ events }: { events: PortalEvent[] }) {
  const [items, setItems] = useState(events);
  const [tab, setTab] = useState<"proximos" | "minhas">("proximos");
  const [filter, setFilter] = useState<EventKind | "todos">("todos");

  const enrolledCount = items.filter((e) => e.enrolled).length;

  const shown = useMemo(() => {
    let list = items;
    if (tab === "minhas") list = list.filter((e) => e.enrolled);
    if (filter !== "todos") list = list.filter((e) => e.kind === filter);
    return list;
  }, [items, tab, filter]);

  const toggle = (id: string) =>
    setItems((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const enrolled = !e.enrolled;
        return { ...e, enrolled, seatsLeft: Math.max(0, e.seatsLeft + (enrolled ? -1 : 1)) };
      }),
    );

  return (
    <>
      <header className="mb-6">
        <h1 className="h-page mb-2">Agenda &amp; treinamentos</h1>
        <p className="max-w-[62ch] text-sm font-light text-muted">
          Educação, networking e lifestyle ao longo do ciclo. As vagas são limitadas: se não puder
          comparecer, avise com antecedência para liberar sua vaga a outro corretor.
        </p>
      </header>

      <div className="mb-5 flex gap-7 border-b border-line">
        {([["proximos", "Próximos eventos"], ["minhas", `Minhas inscrições`]] as const).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`-mb-px border-b pb-3 text-sm transition ${
              tab === k ? "border-ink font-medium text-ink" : "border-transparent font-light text-muted hover:text-ink"
            }`}
          >
            {label}
            {k === "minhas" && <span className="font-light text-muted"> · {enrolledCount}</span>}
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFilter("todos")} className={`chip ${filter === "todos" ? "chip-on" : ""}`}>
          Todos
        </button>
        {EVENT_KINDS.map((k) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`chip ${filter === k ? "chip-on" : ""}`}>
            {EVENT_LABEL[k]}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="card p-10 text-center text-sm font-light text-muted">
          {tab === "minhas" ? "Você ainda não se inscreveu em nenhum encontro." : "Nenhum evento nesta categoria."}
        </div>
      )}

      <div className="space-y-3.5">
        {shown.map((e) => {
          const d = dateParts(e.date);
          const full = e.seatsLeft === 0 && !e.enrolled;
          return (
            <article key={e.id} className="card flex flex-col overflow-hidden md:flex-row">
              <div className="flex shrink-0 items-center gap-3 border-b border-line px-5 py-4 text-left md:w-28 md:flex-col md:items-center md:justify-center md:gap-0 md:border-b-0 md:border-r md:py-6 md:text-center">
                <div className="text-3xl font-light leading-none">{d.day}</div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted md:mt-1">{d.month}</div>
                <div className="ml-auto text-[11px] font-light text-muted md:ml-0 md:mt-2.5">{d.weekday}</div>
              </div>

              <div className="flex flex-1 flex-wrap items-center gap-5 p-5 md:p-6">
                <div className="min-w-[230px] flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="kicker">{EVENT_LABEL[e.kind]}</span>
                    {e.inviteOnly && (
                      <span className="rounded bg-ink px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-bg">
                        Exclusivo · por convite
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-[15px] font-medium"><Link href={`/portal/agenda/${e.id}`} className="hover:text-brand">{e.title}</Link></h2>
                  <p className="mt-1 text-[13px] font-light text-muted">{e.description}</p>
                  <div className="mt-2.5 flex flex-wrap gap-4 text-[11px] font-light text-muted">
                    <span>{e.time}</span>
                    <span>{e.place}</span>
                    <span className={full ? "text-brand" : undefined}>
                      {full ? "Vagas esgotadas" : `${e.seatsLeft} de ${e.seatsTotal} vagas disponíveis`}
                    </span>
                    <Link href={`/portal/agenda/${e.id}`} className="underline">Ver detalhes</Link>
                  </div>
                </div>

                <div className="flex w-full shrink-0 flex-col gap-2 md:w-52">
                  {e.enrolled ? (
                    <>
                      <div className="flex items-center justify-center gap-2 text-[13px] font-light text-muted">
                        <svg viewBox="0 0 24 24" className="size-3.5 text-ok" fill="none" stroke="currentColor" strokeWidth={1.8}>
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                        Inscrição confirmada
                      </div>
                      <button type="button" onClick={() => toggle(e.id)} className="btn-ghost justify-center text-xs uppercase tracking-wider">
                        Não poderei ir
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => toggle(e.id)} className="btn justify-center text-xs uppercase tracking-wider">
                      {full ? "Entrar na lista de espera" : e.inviteOnly ? "Confirmar presença" : "Inscrever-se"}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}