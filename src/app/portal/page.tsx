import Link from "next/link";
import { HomeCarousel } from "@/components/home-carousel";
import { NoticeThumb } from "@/components/notice-thumb";
import { SimulateSale } from "@/components/simulate-sale";
import {
  ME, NOTICE_LABEL, EVENT_LABEL, dateParts, formatDate, getCatalog, getDevelopments,
  getEvents, getPointsSummary, nf,
} from "@/lib/conexao";
import { getTier, visibleNotices } from "@/lib/tier";

export const metadata = { title: "Início · Conexão GA" };

const DEV_STATUS = { lancamento: "Lançamento", em_obras: "Em construção", entregue: "Entregue" } as const;

const PERKS = [
  "Pontuação e resgates na Wishlist GA",
  "Eventos exclusivos para Parceiros Haus",
  "Sua colocação no ranking do ciclo",
  "Selo Parceiro Haus no seu perfil",
];

function HouseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden>
      <path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" />
    </svg>
  );
}

export default async function InicioPage() {
  const tier = await getTier();
  const [notices, events, devs, catalog, sum] = await Promise.all([
    visibleNotices(tier), getEvents(), getDevelopments(), getCatalog(), getPointsSummary(),
  ]);
  const next = events.find((e) => e.enrolled) ?? events[0];
  const nd = dateParts(next.date);
  const wish = ["rimowa-classic", "macbook-air"].map((id) => catalog.find((i) => i.id === id)).filter((w): w is NonNullable<typeof w> => w !== undefined);

  return (
    <>
      <HomeCarousel />

      {tier === "haus" ? (
        <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <div className="card px-5 py-6">
            <div className="kicker">Saldo disponível</div>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="figure text-[32px] leading-none text-brand">{nf(sum.available)}</span>
              <span className="text-xs text-muted">pts</span>
            </div>
            <p className="mt-3 text-xs font-light text-muted">Pronto para resgate na Wishlist GA</p>
          </div>
          <div className="card px-5 py-6">
            <div className="kicker">Pontos pendentes</div>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="figure text-[32px] leading-none">{nf(sum.pending)}</span>
              <span className="text-xs text-muted">pts</span>
            </div>
            <p className="mt-3 text-xs font-light text-muted">Creditados junto com a liberação da comissão</p>
          </div>
          <div className="card px-5 py-6">
            <div className="kicker">Sua colocação</div>
            <div className="figure mt-4 text-[32px] leading-none">{ME.rank}<sup>º</sup></div>
            <Link href="/portal/ranking" className="mt-3 inline-block text-xs font-light underline">Ver ranking do ciclo</Link>
          </div>
          <div className="card px-5 py-6">
            <div className="kicker">Próximo encontro</div>
            <Link href={`/portal/agenda/${next.id}`} className="mt-3 block text-[15px] leading-snug hover:text-brand">{next.title}</Link>
            <p className="mt-2 text-[11px] font-light text-muted">
              {nd.day}/{next.date.slice(5, 7)} · {next.time}{next.enrolled ? " · Inscrição confirmada" : ""}
            </p>
          </div>
        </div>
      ) : (
        <section className="card mb-6 grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-lg font-normal">O que a sua primeira venda libera</h2>
            <ul className="mt-4 grid gap-x-6 gap-y-3 text-[13px] font-light sm:grid-cols-2 lg:grid-cols-3">
              {PERKS.map((p) => (
                <li key={p} className="flex gap-2"><HouseIcon />{p}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2.5 md:w-60">
            <Link href="/portal/empreendimentos" className="btn">Ver empreendimentos</Link>
            <SimulateSale className="btn-ghost" />
          </div>
        </section>
      )}

      <section className="card mb-6 p-6">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-lg font-normal">Comunicados recentes</h2>
          <Link href="/portal/comunicados" className="text-xs font-light underline">Ver todos os comunicados</Link>
        </div>
        {notices.slice(0, 3).map((n) => (
          <div key={n.id} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
            <NoticeThumb kind={n.kind} unread={!n.read} />
            <div>
              <div className="kicker">{NOTICE_LABEL[n.kind]} · {formatDate(n.date)}</div>
              <div className="mt-1 text-sm">{n.title}</div>
            </div>
          </div>
        ))}
      </section>

      <div className="mb-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-lg font-normal">Sua wishlist</h2>
            <Link href="/portal/catalogo" className="text-xs font-light underline">Abrir minha wishlist</Link>
          </div>
          <div className="space-y-6">
            {wish.map((w) => {
              const missing = w.points - sum.available;
              const covered = sum.available + sum.pending >= w.points;
              const pct = tier === "haus" ? Math.min(100, (sum.available / w.points) * 100) : 0;
              return (
                <div key={w.id} className="flex gap-4">
                  <div className="grid size-14 shrink-0 place-items-center bg-tile text-muted">
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1}><rect x="5" y="6" width="14" height="12" rx="2" /></svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <div className="kicker">{w.brand}</div>
                      <div className="text-xs font-medium">{nf(w.points)} pts</div>
                    </div>
                    <div className="text-sm">{w.name}</div>
                    <div className="my-2.5 h-0.5 bg-surface-2">
                      <div className="h-0.5 bg-brand" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-[11px] font-light text-muted">
                      {tier === "ga"
                        ? "Resgate liberado quando você se tornar Parceiro Haus"
                        : missing <= 0
                          ? "Pronto para resgate"
                          : `Faltam ${nf(missing)} pts${covered ? " · seus pontos pendentes cobrem a diferença" : ""}`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-6">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-lg font-normal">Agenda</h2>
            <Link href="/portal/agenda" className="text-xs font-light underline">Ver todos</Link>
          </div>
          {events.slice(0, 3).map((e) => {
            const d = dateParts(e.date);
            return (
              <div key={e.id} className="flex gap-4 border-b border-line py-4 last:border-b-0">
                <div className="w-10 text-center">
                  <div className="figure text-2xl leading-none">{d.day}</div>
                  <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted">{d.month}</div>
                </div>
                <div>
                  <div className="kicker">{EVENT_LABEL[e.kind]}</div>
                  <Link href={`/portal/agenda/${e.id}`} className="mt-1 block text-sm hover:text-brand">{e.title}</Link>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-lg font-normal">Empreendimentos</h2>
        <Link href="/portal/empreendimentos" className="text-xs font-light underline">Ver todos</Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {devs.map((d) => (
          <Link key={d.id} href="/portal/empreendimentos" className="flex h-44 flex-col justify-between bg-side p-6 text-side-ink transition hover:opacity-95">
            <span className="self-start border border-side-ink/70 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]">
              {DEV_STATUS[d.status]}
            </span>
            <div>
              <div className="text-xl font-light uppercase tracking-[0.18em]">{d.name}</div>
              <div className="mt-1.5 text-[11px] font-light text-side-muted">{d.district.replace(", João Pessoa", "")}</div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}