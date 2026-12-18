"use client";

import Link from "next/link";
import { EVENT_LABEL, NOTICE_LABEL, dateParts, formatDate, nf, type CatalogItem, type Development } from "@/lib/conexao";
import { HomeCarousel } from "@/components/home-carousel";
import { NoticeThumb } from "@/components/notice-thumb";
import { ProductPhoto } from "@/components/product-photo";
import { usePortal } from "@/components/portal-state";
import { SimulateSale } from "@/components/simulate-sale";

const DEV_STATUS = { lancamento: "Lançamento", em_obras: "Em construção", entregue: "Entregue" } as const;
const PERKS = [
  "Pontuação e resgates na Wishlist GA",
  "Eventos exclusivos para Parceiros Haus",
  "Sua colocação no ranking do ciclo",
  "Selo Parceiro Haus no seu perfil",
];

function HouseIcon() {
  return <svg viewBox="0 0 24 24" className="mt-px size-[18px] shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M10 21v-6h4v6" /></svg>;
}

export function HomeView({ catalog, devs, rank }: { catalog: CatalogItem[]; devs: Development[]; rank: number }) {
  const { haus, balance, pending, favs, notices, events, eventStatus, need, canAfford, markRead } = usePortal();

  const mine = events.find((e) => eventStatus(e).inscrito);
  const next = mine ?? events[0];
  const nd = next ? dateParts(next.date) : null;
  const wish = catalog.filter((c) => favs.includes(c.id)).sort((a, b) => need(a) - need(b));

  return (
    <>
      <HomeCarousel />

      {haus ? (
        <section className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <div className="card px-5 py-5">
            <div className="kicker">Saldo disponível</div>
            <div className="figure mt-2.5 text-4xl leading-none text-brand">{nf(balance)}<span className="text-base"> pts</span></div>
            <div className="mt-1.5 text-[13px] text-muted">Pronto para resgate na Wishlist GA</div>
          </div>
          <div className="card px-5 py-5">
            <div className="kicker">Pontos pendentes</div>
            <div className="figure mt-2.5 text-4xl leading-none">{nf(pending)}<span className="text-base"> pts</span></div>
            <div className="mt-1.5 text-[13px] text-muted">Creditados junto com a liberação da comissão</div>
          </div>
          <div className="card px-5 py-5">
            <div className="kicker">Sua colocação</div>
            <div className="figure mt-2.5 text-4xl leading-none">{rank}º</div>
            <Link href="/portal/ranking" className="mt-1.5 inline-block text-[13px] font-semibold text-brand underline underline-offset-[3px]">Ver ranking do ciclo</Link>
          </div>
          <div className="card px-5 py-5">
            <div className="kicker">Próximo encontro</div>
            {next && nd && (
              <>
                <Link href={`/portal/agenda/${next.id}`} className="mt-3 block text-base font-semibold leading-snug hover:text-brand">{next.title}</Link>
                <div className="mt-1.5 text-[13px] text-muted">{nd.day}/{next.date.slice(5, 7)} · {next.time}{mine ? " · Inscrição confirmada" : ""}</div>
              </>
            )}
          </div>
        </section>
      ) : (
        <section className="card mb-6 flex flex-wrap items-center justify-between gap-6 p-6 md:p-7">
          <div className="flex-[1_1_420px]">
            <h2 className="text-lg font-semibold">O que a sua primeira venda libera</h2>
            <div className="mt-[18px] grid gap-3.5 sm:grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
              {PERKS.map((p) => <div key={p} className="flex items-start gap-2.5 text-sm leading-snug"><HouseIcon />{p}</div>)}
            </div>
          </div>
          <div className="flex flex-[0_1_260px] flex-col gap-2.5">
            <Link href="/portal/empreendimentos" className="btn">Ver empreendimentos</Link>
            <SimulateSale className="btn-ghost" />
          </div>
        </section>
      )}

      <section className="card mb-6 px-5 py-5 md:px-7 md:py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold">Comunicados recentes</h2>
          <Link href="/portal/comunicados" className="inline-flex min-h-8 items-center text-[13px] font-semibold text-brand underline underline-offset-[3px]">Ver todos os comunicados</Link>
        </div>
        <div className="mt-2 flex flex-col">
          {notices.slice(0, 3).map((n, i, a) => (
            <Link key={n.id} href="/portal/comunicados" onClick={() => markRead(n.id)}
              className={`flex items-start gap-3.5 py-3.5 text-left ${i < a.length - 1 ? "border-b border-line" : ""}`}>
              <NoticeThumb kind={n.kind} unread={!n.read} size="lg" />
              <span className="min-w-0 flex-1 pt-1">
                <span className="kicker block text-brand">{NOTICE_LABEL[n.kind]} · {formatDate(n.date)}</span>
                <span className="mt-1 block text-[15px] font-semibold">{n.title}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-6 flex flex-wrap gap-4">
        <div className="card min-w-[280px] flex-[3_1_420px] p-6 md:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">Sua wishlist</h2>
            <Link href="/portal/catalogo" className="text-[13px] font-semibold text-brand underline underline-offset-[3px]">Abrir minha wishlist</Link>
          </div>
          {wish.length === 0 && <p className="mt-[18px] text-sm text-muted">Marque o coração nos itens da Wishlist GA para acompanhar quanto falta para cada um.</p>}
          <div className="mt-5 flex flex-col gap-[18px]">
            {wish.map((w) => {
              const pct = Math.min(100, Math.round((balance / need(w)) * 100));
              const can = canAfford(w);
              const reach = haus && balance + pending >= need(w);
              return (
                <div key={w.id} className="flex items-center gap-4">
                  <div className="grid size-16 shrink-0 place-items-center overflow-hidden bg-surface-2 text-muted"><ProductPhoto item={w} iconClass="size-9" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap justify-between gap-3">
                      <div><span className="kicker">{w.brand}</span><div className="mt-0.5 text-[15px] font-semibold">{w.name}</div></div>
                      <div className="text-sm font-bold">{nf(w.points)} pts</div>
                    </div>
                    <div className="mt-2.5 h-1 rounded bg-surface-2"><div className="h-1 rounded bg-brand" style={{ width: `${pct}%` }} /></div>
                    <div className="mt-2 text-[13px] text-ink/75">
                      {!haus ? "Resgate liberado quando você se tornar Parceiro Haus" : can ? "Pronto para resgate"
                        : `Faltam ${nf(need(w) - balance)} pts${reach ? " · seus pontos pendentes cobrem a diferença" : ""}`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card min-w-[260px] flex-[2_1_300px] p-6 md:p-7">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">Agenda</h2>
            <Link href="/portal/agenda" className="text-[13px] font-semibold text-brand underline underline-offset-[3px]">Ver todos</Link>
          </div>
          <div className="mt-3 flex flex-col">
            {events.slice(0, 3).map((e, i, a) => {
              const d = dateParts(e.date);
              return (
                <div key={e.id} className={`flex gap-3.5 py-3.5 ${i < a.length - 1 ? "border-b border-line" : ""}`}>
                  <div className="w-12 shrink-0 text-center">
                    <div className="figure text-2xl leading-none">{d.day}</div>
                    <div className="kicker mt-1 text-[10px]">{d.month}</div>
                  </div>
                  <div>
                    <div className="kicker text-brand">{EVENT_LABEL[e.kind]}</div>
                    <Link href={`/portal/agenda/${e.id}`} className="mt-0.5 block text-sm font-semibold leading-snug hover:text-brand">{e.title}</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3.5 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-semibold">Empreendimentos</h2>
          <Link href="/portal/empreendimentos" className="text-[13px] font-semibold text-brand underline underline-offset-[3px]">Ver todos</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
          {devs.map((d) => (
            <Link key={d.id} href="/portal/empreendimentos" className="relative flex min-h-[190px] flex-col justify-end gap-2 overflow-hidden bg-[#1a1a19] p-7 text-left text-side-ink">
              <span className="mb-auto self-start border border-brand/70 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">{DEV_STATUS[d.status]}</span>
              <span className="text-[22px] font-display font-light uppercase leading-tight tracking-[0.14em]">{d.name}</span>
              <span className="text-xs text-side-ink/80">{d.district.replace(", João Pessoa", "")}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
