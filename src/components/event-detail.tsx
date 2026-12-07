"use client";

import Link from "next/link";
import { useState } from "react";
import { EVENT_LABEL, dateParts, formatDate, type PortalEvent } from "@/lib/conexao";

export function EventDetail({ event }: { event: PortalEvent }) {
  const [enrolled, setEnrolled] = useState(!!event.enrolled);
  const base = event.seatsTotal - event.seatsLeft - (event.enrolled ? 1 : 0);
  const taken = base + (enrolled ? 1 : 0);
  const left = Math.max(0, event.seatsTotal - taken);
  const full = left === 0 && !enrolled;
  const d = dateParts(event.date);

  return (
    <>
      <Link href="/portal/agenda" className="mb-5 inline-flex items-center gap-2 text-xs font-light text-muted hover:text-ink">
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6}><path d="M15 18l-6-6 6-6" /></svg>
        Voltar para a agenda
      </Link>

      <article className="card overflow-hidden">
        <header className="grid gap-6 bg-side p-6 text-side-ink md:grid-cols-[auto_1fr] md:p-8">
          <div className="text-center md:w-28">
            <div className="text-5xl font-light leading-none">{d.day}</div>
            <div className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">{d.month}</div>
            <div className="mt-2 text-xs font-light capitalize text-side-muted">{d.weekday}</div>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">{EVENT_LABEL[event.kind]}</span>
              {event.inviteOnly && (
                <span className="rounded border border-side-line px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider">Exclusivo · por convite</span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-light leading-snug md:text-3xl">{event.title}</h1>
            <p className="mt-3 max-w-[60ch] text-sm font-light text-side-muted">{event.description}</p>
          </div>
        </header>

        <div className="grid gap-8 p-6 md:grid-cols-[1.4fr_1fr] md:p-8">
          <div>
            <h2 className="kicker mb-4">Informações</h2>
            <dl className="grid gap-5 sm:grid-cols-2">
              <div><dt className="text-[11px] uppercase tracking-wider text-muted">Data</dt><dd className="mt-1 text-sm">{formatDate(event.date)} · {d.weekday}</dd></div>
              <div><dt className="text-[11px] uppercase tracking-wider text-muted">Horário</dt><dd className="mt-1 text-sm">{event.time}</dd></div>
              <div><dt className="text-[11px] uppercase tracking-wider text-muted">Local</dt><dd className="mt-1 text-sm">{event.place}</dd></div>
              <div><dt className="text-[11px] uppercase tracking-wider text-muted">Vagas</dt>
                <dd className="mt-1 text-sm">{full ? "Esgotadas" : `${left} de ${event.seatsTotal} disponíveis`}</dd></div>
            </dl>
            <h2 className="kicker mb-3 mt-8">Orientações</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-[13px] font-light text-muted">
              <li>Chegue com 15 minutos de antecedência.</li>
              <li>As vagas são limitadas e individuais.</li>
              <li>Se não puder comparecer, cancele sua inscrição para liberar a vaga a outro corretor.</li>
            </ul>
          </div>

          <aside className="self-start rounded border border-line p-5">
            {enrolled ? (
              <>
                <div className="flex items-center gap-2 text-sm">
                  <svg viewBox="0 0 24 24" className="size-4 text-ok" fill="none" stroke="currentColor" strokeWidth={1.8}><path d="M20 6L9 17l-5-5" /></svg>
                  Inscrição confirmada
                </div>
                <button type="button" onClick={() => setEnrolled(false)} className="btn-ghost mt-4 w-full justify-center text-xs uppercase tracking-wider">
                  Não poderei ir
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setEnrolled(true)} className="btn w-full justify-center text-xs uppercase tracking-wider">
                {full ? "Entrar na lista de espera" : event.inviteOnly ? "Confirmar presença" : "Inscrever-se"}
              </button>
            )}
            <p className="mt-3 text-[11px] font-light text-muted">Você receberá um lembrete antes do encontro.</p>
          </aside>
        </div>
      </article>
    </>
  );
}