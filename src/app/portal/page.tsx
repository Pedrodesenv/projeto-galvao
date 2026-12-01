import Link from "next/link";
import {
  ME, NOTICE_LABEL, EVENT_LABEL, dateParts, formatDate, getCatalog, getDevelopments,
  getEvents, getNotices, getPointsSummary, nf,
} from "@/lib/conexao";

export const metadata = { title: "Início · Conexão GA" };

const CYCLE = { start: "2026-12-16", end: "2027-12-31", redeemUntil: "31/03/2028" };

function cycleProgress(today: string) {
  const t = (s: string) => new Date(s).getTime();
  return Math.min(100, Math.max(0, ((t(today) - t(CYCLE.start)) / (t(CYCLE.end) - t(CYCLE.start))) * 100));
}

export default async function InicioPage() {
  const [notices, events, devs, catalog, sum] = await Promise.all([
    getNotices(), getEvents(), getDevelopments(), getCatalog(), getPointsSummary(),
  ]);
  const next = events.find((e) => e.enrolled) ?? events[0];
  const nd = dateParts(next.date);
  const wish = ["rimowa-classic", "macbook-air"]
    .map((id) => catalog.find((i) => i.id === id)!)
    .filter(Boolean);
  const progress = cycleProgress(ME.rankUpdated);
  const first = ME.name.split(" ")[0];

  const kpis = [
    <div key="a">
      <div className="kicker">Saldo disponível</div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="figure text-4xl text-brand">{nf(sum.available)}</span>
        <span className="text-xs text-muted">pts</span>
      </div>
      <p className="mt-2 text-xs font-light text-muted">Pronto para resgate na Wishlist GA</p>
    </div>,
    <div key="b">
      <div className="kicker">Pontos pendentes</div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="figure text-4xl">{nf(sum.pending)}</span>
        <span className="text-xs text-muted">pts</span>
      </div>
      <p className="mt-2 text-xs font-light text-muted">Creditados junto com a liberação da comissão</p>
    </div>,
    <div key="c">
      <div className="kicker">Sua colocação</div>
      <div className="figure mt-3 text-4xl">{ME.rank}<sup className="text-base">º</sup></div>
      <Link href="/portal/ranking" className="mt-2 inline-block text-xs font-light underline">Ver ranking do ciclo</Link>
    </div>,
    <div key="d">
      <div className="kicker">Próximo encontro</div>
      <p className="mt-3 text-[15px] font-medium leading-snug">{next.title}</p>
      <p className="mt-2 text-[11px] font-light text-muted">
        {nd.day}/{String(new Date(next.date).getUTCMonth() + 1).padStart(2, "0")} · {next.time}
        {next.enrolled ? " · Inscrição confirmada" : ""}
      </p>
    </div>,
  ];

  return (
    <>
      <header className="mb-6">
        <div className="kicker">Conexão GA</div>
        <h1 className="h-page mt-1">Início</h1>
      </header>

      <section className="mb-4 grid gap-6 rounded bg-side p-6 text-side-ink md:grid-cols-[1.4fr_1fr] md:p-8">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">Ciclo 2026/2027</div>
          <h2 className="mt-3 text-4xl font-light uppercase tracking-[0.18em]">Olá, {first}.</h2>
          <p className="mt-5 max-w-[52ch] text-sm font-light text-side-muted">
            Cada venda aproxima você do que deseja. Acompanhe seus pontos, escolha seu próximo prêmio e
            garanta sua vaga nos próximos encontros.
          </p>
        </div>
        <div className="self-end">
          <div className="flex justify-between text-[11px] font-light text-side-muted">
            <span>{formatDate(CYCLE.start)}</span><span>{formatDate(CYCLE.end)}</span>
          </div>
          <div className="my-2 h-px bg-side-line">
            <div className="h-px bg-brand" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-[11px] font-light text-side-muted">Resgates do saldo até {CYCLE.redeemUntil}</div>
        </div>
      </section>

      <div className="mb-4 grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {kpis.map((k, i) => <div key={i} className="card p-5">{k}</div>)}
      </div>

      <section className="card mb-4 p-6">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-medium">Comunicados recentes</h2>
          <Link href="/portal/comunicados" className="text-xs font-light underline">Ver todos os comunicados</Link>
        </div>
        {notices.slice(0, 3).map((n) => (
          <div key={n.id} className="flex gap-3 border-b border-line py-3 last:border-b-0">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
            <div>
              <div className="kicker">{NOTICE_LABEL[n.kind]} · {formatDate(n.date)}</div>
              <div className="mt-1 text-sm">{n.title}</div>
            </div>
          </div>
        ))}
      </section>

      <div className="mb-4 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <section className="card p-6">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-lg font-medium">Sua wishlist</h2>
            <Link href="/portal/catalogo" className="text-xs font-light underline">Abrir minha wishlist</Link>
          </div>
          <div className="space-y-5">
            {wish.map((w) => {
              const missing = w.points - sum.available;
              const covered = sum.available + sum.pending >= w.points;
              return (
                <div key={w.id} className="flex gap-4">
                  <div className="grid size-14 shrink-0 place-items-center bg-tile text-muted">
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1}>
                      <rect x="5" y="6" width="14" height="12" rx="2" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <div className="kicker">{w.brand}</div>
                      <div className="text-xs font-medium">{nf(w.points)} pts</div>
                    </div>
                    <div className="text-sm">{w.name}</div>
                    <div className="my-2 h-0.5 bg-line">
                      <div className="h-0.5 bg-brand" style={{ width: `${Math.min(100, (sum.available / w.points) * 100)}%` }} />
                    </div>
                    <div className="text-[11px] font-light text-muted">
                      {missing <= 0 ? "Pronto para resgate" : `Faltam ${nf(missing)} pts`}
                      {missing > 0 && covered ? " · seus pontos pendentes cobrem a diferença" : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card p-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-medium">Agenda</h2>
            <Link href="/portal/agenda" className="text-xs font-light underline">Ver todos</Link>
          </div>
          {events.slice(0, 3).map((e) => {
            const d = dateParts(e.date);
            return (
              <div key={e.id} className="flex gap-4 border-b border-line py-3.5 last:border-b-0">
                <div className="w-9 text-center">
                  <div className="figure text-2xl">{d.day}</div>
                  <div className="text-[9px] font-semibold uppercase tracking-wider text-muted">{d.month}</div>
                </div>
                <div>
                  <div className="kicker">{EVENT_LABEL[e.kind]}</div>
                  <div className="mt-0.5 text-sm">{e.title}</div>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-lg font-medium">Lançamentos</h2>
        <Link href="/portal/empreendimentos" className="text-xs font-light underline">Books e tabelas</Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {devs.map((d) => (
          <Link key={d.id} href="/portal/empreendimentos" className="flex h-44 flex-col justify-end rounded bg-side p-6 text-side-ink">
            <div className="text-xl font-light uppercase tracking-[0.18em]">{d.name}</div>
            <div className="mt-1.5 text-[11px] font-light text-side-muted">{d.district.replace(", João Pessoa", "")}</div>
          </Link>
        ))}
      </div>
    </>
  );
}