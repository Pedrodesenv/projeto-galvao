"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EVENT_KINDS, EVENT_LABEL, dateParts, type EventKind, type PortalEvent } from "@/lib/conexao";
import { usePortal } from "@/components/portal-state";

export const accessLabel = (e: PortalEvent) => (e.inviteOnly ? "Por convite" : e.hausOnly ? "Parceiros Haus" : "Evento livre");

function LockIcon() {
  return <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-ink/70" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><rect x="5" y="11" width="14" height="10" rx="1" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
}
function Check() {
  return <svg viewBox="0 0 24 24" className="size-[18px] text-brand" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
}

/** Bloco de ação de um evento (inscrever, cancelar, lista de espera ou bloqueado). Usado na lista e no detalhe. */
export function EventAction({ e, stacked = false }: { e: PortalEvent; stacked?: boolean }) {
  const { haus, eventStatus, joinEvent, cancelEvent } = usePortal();
  const st = eventStatus(e);
  const locked = !haus && !!e.hausOnly;
  const label = st.listaEspera ? "Você está na lista de espera" : e.inviteOnly ? "Presença confirmada" : "Inscrição confirmada";

  if (locked) {
    return (
      <>
        <div className="flex items-center gap-2 text-[13px] font-bold text-ink/85"><LockIcon />Exclusivo para Parceiros Haus</div>
        <div className="text-[13px] leading-relaxed text-muted">Libere com a sua primeira venda Galvão Amorim.</div>
      </>
    );
  }
  if (st.inscrito || st.listaEspera) {
    return (
      <>
        <div className="flex items-center gap-2 text-sm font-semibold text-ink/85"><Check />{label}</div>
        <button type="button" onClick={() => cancelEvent(e)} className={stacked ? "min-h-11 self-start text-[13px] font-semibold text-brand underline underline-offset-[3px]" : "btn-ghost"}>Não poderei ir</button>
      </>
    );
  }
  return (
    <button type="button" onClick={() => joinEvent(e)} className="btn">
      {st.esgotado ? "Entrar na lista de espera" : e.inviteOnly ? "Confirmar presença" : "Inscrever-se"}
    </button>
  );
}

export function AgendaList({ events }: { events: PortalEvent[] }) {
  const { haus, eventStatus, cancelEvent, say } = usePortal();
  const [tab, setTab] = useState<"proximos" | "minhas">("proximos");
  const [filter, setFilter] = useState<EventKind | "todos">("todos");

  const mine = events.filter((e) => { const s = eventStatus(e); return s.inscrito || s.listaEspera; });
  const shown = useMemo(() => (filter === "todos" ? events : events.filter((e) => e.kind === filter)), [events, filter]);

  return (
    <>
      <header className="mb-6 max-w-[64ch]">
        <h1 className="h-page mb-2.5">Agenda &amp; treinamentos</h1>
        <p className="text-[15px] font-light leading-relaxed text-muted">
          Educação, networking e lifestyle ao longo do ciclo. As vagas são limitadas: se não puder comparecer, avise com antecedência para liberar sua vaga a outro corretor.
        </p>
      </header>

      {!haus && (
        <div className="card mb-5 flex items-center gap-3.5 bg-surface-2/40 px-5 py-4 text-sm leading-relaxed">
          <svg viewBox="0 0 24 24" className="size-[18px] shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden><path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /></svg>
          <div>Como Parceiro GA, você se inscreve nos <b className="font-semibold">eventos livres</b>. Os eventos exclusivos ficam disponíveis a partir da sua primeira venda.</div>
        </div>
      )}

      <div role="tablist" aria-label="Agenda" className="mb-5 flex gap-7 overflow-x-auto border-b border-line">
        {([["proximos", "Próximos eventos"], ["minhas", `Minhas inscrições · ${mine.length}`]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)}
            className={`-mb-px min-h-11 shrink-0 border-b-2 px-0.5 text-sm ${tab === k ? "border-ink font-bold text-ink" : "border-transparent font-medium text-muted"}`}>{l}</button>
        ))}
      </div>

      {tab === "minhas" && (
        <>
          {mine.length === 0 && (
            <section className="card flex flex-col items-center gap-3 p-9 text-center">
              <h2 className="text-[19px] font-semibold">Você ainda não tem inscrições em próximos eventos</h2>
              <button type="button" onClick={() => setTab("proximos")} className="btn">Ver agenda</button>
            </section>
          )}
          <div className="flex flex-col gap-3">
            {mine.map((e) => {
              const d = dateParts(e.date);
              const st = eventStatus(e);
              return (
                <article key={e.id} className="card flex flex-wrap items-center gap-5 px-5 py-5 md:px-6">
                  <div className="w-[72px] shrink-0 text-center">
                    <div className="figure text-[32px] leading-none">{d.day}</div>
                    <div className="kicker mt-1">{d.month}</div>
                  </div>
                  <div className="min-w-0 flex-[1_1_280px]">
                    <div className="kicker text-brand">{EVENT_LABEL[e.kind]}</div>
                    <div className="mt-1 text-base font-semibold"><Link href={`/portal/agenda/${e.id}`} className="hover:underline hover:underline-offset-4">{e.title}</Link></div>
                    <div className="mt-1 text-[13px] text-muted">{e.time} · {e.place}</div>
                    <div className="mt-1.5 text-xs text-ink/75">{st.listaEspera ? "Avisaremos por e-mail e WhatsApp se uma vaga abrir" : "Confirmação enviada por e-mail e WhatsApp"}</div>
                  </div>
                  <span className={`px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] ${st.listaEspera ? "border border-line text-ink/75" : "bg-surface-2 text-ink/80"}`}>
                    {st.listaEspera ? "Você está na lista de espera" : e.inviteOnly ? "Presença confirmada" : "Inscrição confirmada"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn-ghost" onClick={() => say("Na versão final, adiciona o evento ao Google Agenda ou ao calendário do celular.")}>Adicionar à agenda</button>
                    <button type="button" className="btn-ghost" onClick={() => cancelEvent(e)}>Não poderei ir</button>
                  </div>
                </article>
              );
            })}
          </div>
          <h2 className="mb-3 mt-8 text-base font-semibold">Eventos realizados</h2>
          <article className="card flex flex-wrap items-center gap-5 bg-surface-2/40 px-5 py-5 md:px-6">
            <div className="w-[72px] shrink-0 text-center"><div className="figure text-[32px] leading-none text-ink/70">16</div><div className="kicker mt-1">dez/26</div></div>
            <div className="min-w-0 flex-[1_1_280px]">
              <div className="kicker">Networking</div>
              <div className="mt-1 text-base font-semibold">Noite de abertura Conexão GA</div>
              <div className="mt-1 text-[13px] text-muted">Presença registrada</div>
            </div>
            <button type="button" className="btn-ghost" onClick={() => say("Na versão final, o arquivo é baixado aqui.")}>Fotos do evento</button>
          </article>
        </>
      )}

      {tab === "proximos" && (
        <>
          <div role="group" aria-label="Tipo de evento" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <button type="button" onClick={() => setFilter("todos")} className={`chip shrink-0 ${filter === "todos" ? "chip-on" : ""}`}>Todos</button>
            {EVENT_KINDS.map((k) => (
              <button key={k} type="button" onClick={() => setFilter(k)} className={`chip shrink-0 ${filter === k ? "chip-on" : ""}`}>{EVENT_LABEL[k]}</button>
            ))}
          </div>
          <div className="flex flex-col gap-3.5">
            {shown.map((e) => {
              const d = dateParts(e.date);
              const st = eventStatus(e);
              return (
                <article key={e.id} className="card flex flex-wrap">
                  <div className="flex w-full items-baseline gap-2.5 border-b border-line px-5 py-3.5 md:block md:w-[120px] md:border-b-0 md:border-r md:px-4 md:py-6 md:text-center">
                    <div className="figure text-[40px] leading-none">{d.day}</div>
                    <div className="kicker md:mt-1.5">{d.month}</div>
                    <div className="text-xs text-muted md:mt-1.5">{d.weekday}</div>
                  </div>
                  <div className="flex min-w-[260px] flex-[1_1_320px] flex-col gap-2 px-5 py-5 md:px-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="kicker text-brand">{EVENT_LABEL[e.kind]}</span>
                      <span className={`px-2 py-[3px] text-[10px] font-bold uppercase tracking-[0.12em] ${e.hausOnly || e.inviteOnly ? "bg-side text-side-ink" : "border border-line text-ink/75"}`}>{accessLabel(e)}</span>
                    </div>
                    <h2 className="text-lg font-semibold leading-snug"><Link href={`/portal/agenda/${e.id}`} className="hover:underline hover:underline-offset-4">{e.title}</Link></h2>
                    <p className="text-sm leading-relaxed text-muted">{e.description}</p>
                    <div className="mt-1 flex flex-wrap gap-x-[18px] gap-y-1 text-[13px] text-ink/80">
                      <span>{e.time}</span><span>{e.place}</span>
                      <span>{st.esgotado ? "Vagas esgotadas" : `${st.vagas} de ${e.seatsTotal} vagas disponíveis`}</span>
                    </div>
                    <div><Link href={`/portal/agenda/${e.id}`} className="inline-flex min-h-11 items-center text-[13px] font-semibold text-brand underline underline-offset-[3px]">Ver detalhes do evento</Link></div>
                  </div>
                  <div className="flex min-w-[220px] flex-[1_1_220px] flex-col justify-center gap-2.5 px-5 pb-5 md:px-6 md:py-5">
                    <EventAction e={e} />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
