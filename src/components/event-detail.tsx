"use client";

import Link from "next/link";
import { EVENT_LABEL, dateLong, formatDate, type PortalEvent } from "@/lib/conexao";
import { usePortal } from "@/components/portal-state";
import { EventAction, accessLabel } from "@/components/agenda-list";

export function EventDetail({ event: e }: { event: PortalEvent }) {
  const { haus, eventStatus, say } = usePortal();
  const st = eventStatus(e);
  const locked = !haus && !!e.hausOnly;

  return (
    <>
      <Link href="/portal/agenda" className="mb-5 inline-flex min-h-11 items-center text-[13px] font-semibold text-brand underline underline-offset-4">← Voltar para a agenda</Link>

      <section className="relative mb-6 flex min-h-[300px] flex-col justify-end gap-3 overflow-hidden bg-side p-7 text-side-ink md:p-10">
        <span className="absolute right-[22px] top-[18px] text-[10px] uppercase tracking-[0.16em] text-side-muted">Imagem ilustrativa do evento</span>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="kicker text-brand">{EVENT_LABEL[e.kind]}</span>
          <span className="border border-brand px-2 py-[3px] text-[10px] font-bold uppercase tracking-[0.12em]">{accessLabel(e)}</span>
        </div>
        <h1 className="max-w-[820px] text-[26px] font-display font-light uppercase leading-tight tracking-[0.14em] md:text-[38px]">{e.title}</h1>
        <div className="text-[15px] text-side-ink/85">{dateLong(e.date)} · {e.time} · {e.place}</div>
      </section>

      <section className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[2_1_460px] flex-col gap-5">
          <div className="card p-6 md:p-7">
            <h2 className="text-lg font-semibold">Sobre o evento</h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-ink/85">{e.long ?? e.description}</p>
          </div>
          {e.program && (
            <div className="card p-6 md:p-7">
              <h2 className="text-lg font-semibold">Programação</h2>
              <div className="mt-2 flex flex-col">
                {e.program.map((p, i) => (
                  <div key={p.time} className={`flex gap-[18px] py-3 text-[15px] ${i < e.program!.length - 1 ? "border-b border-line" : ""}`}>
                    <span className="w-16 shrink-0 font-bold text-brand">{p.time}</span><span>{p.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {e.speaker && (
            <div className="card flex flex-wrap items-center gap-5 p-6 md:p-7">
              <div className="grid size-24 shrink-0 place-items-center rounded-full bg-surface-2 text-muted">
                <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c0-4 3-6 7-6s7 2 7 6" /></svg>
              </div>
              <div className="min-w-[220px] flex-1">
                <div className="kicker">{e.speakerLabel}</div>
                <div className="mt-1 text-lg font-semibold">{e.speaker}</div>
                <div className="mt-1 text-sm text-muted">{e.role}</div>
              </div>
              <span className="text-[11px] uppercase tracking-[0.12em] text-muted">Foto do palestrante</span>
            </div>
          )}
        </div>

        <aside className="card flex min-w-[280px] flex-[1_1_280px] flex-col gap-3.5 p-6">
          <div>
            {([
              ["Data", `${formatDate(e.date)} · ${new Date(`${e.date}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" })}`],
              ["Horário", e.time],
              ["Local", e.place],
              ["Vagas", st.esgotado ? "Vagas esgotadas" : `${st.vagas} de ${e.seatsTotal} vagas disponíveis`],
            ] as const).map(([k, v], i, a) => (
              <div key={k} className={`flex justify-between gap-3 py-2.5 text-sm ${i < a.length - 1 ? "border-b border-line" : ""}`}>
                <span className="text-muted">{k}</span><b className="text-right">{v}</b>
              </div>
            ))}
          </div>
          {st.inscrito || st.listaEspera ? (
            <button type="button" className="btn-ghost" onClick={() => say("Na versão final, adiciona o evento ao Google Agenda ou ao calendário do celular.")}>Adicionar à minha agenda</button>
          ) : null}
          <EventAction e={e} stacked />
          {!locked && <div className="bg-bg px-3.5 py-3 text-xs leading-relaxed text-ink/75">A confirmação da inscrição chega automaticamente no seu e-mail e WhatsApp, com lembrete na véspera.</div>}
        </aside>
      </section>
    </>
  );
}
