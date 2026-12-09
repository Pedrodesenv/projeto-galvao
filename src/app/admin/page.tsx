import Link from "next/link";
import { PageHeader, Stat } from "@/components/ui";
import { brl, brlCompact, getBrokers } from "@/lib/data";
import {
  EVENT_LABEL, NOTICE_LABEL, STAGES, ME, dateParts, formatDate,
  getEvents, getNotices, getPointsSummary, getRanking, getRedemptions, nf,
} from "@/lib/conexao";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Dashboard · Admin" };

export default async function Dashboard() {
  await requireStaff();
  const [brokers, ranking, redemptions, events, notices, sum] = await Promise.all([
    getBrokers(), getRanking(), getRedemptions(), getEvents(), getNotices(), getPointsSummary(),
  ]);
  const active = brokers.filter((b) => b.active);
  const vgv = brokers.reduce((s, b) => s + b.vgvCents, 0);
  const inProgress = redemptions.filter((r) => r.stage < 4);
  const next = events[0];
  const top = [...brokers].sort((a, b) => b.vgvCents - a.vgvCents).slice(0, 5);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Conexão GA · Ciclo 2026/2027" />

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Corretores ativos" value={active.length} hint={`${brokers.length} cadastrados`} />
        <Stat label="VGV comercializado" value={brlCompact(vgv)} hint={brl(vgv)} />
        <Stat label="Pontos creditados" value={nf(sum.accumulated - sum.pending)} hint={`${nf(sum.pending)} pendentes`} />
        <Stat label="Resgates em andamento" value={inProgress.length + 1} hint={`${redemptions.filter((r) => r.stage === 4).length} entregues`} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider">Ranking do ciclo</h2>
            <Link href="/admin/vendas" className="text-xs font-semibold text-brand">Vendas e pontos</Link>
          </div>
          <ol className="divide-y divide-line">
            {ranking.slice(0, 5).map((r, i) => (
              <li key={r.name} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="figure w-6 text-lg text-muted">{i + 1}</span>
                <span className="flex-1 font-medium">{r.name}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider">Resgates em andamento</h2>
            <Link href="/admin/resgates" className="text-xs font-semibold text-brand">Ver todos</Link>
          </div>
          <ul className="divide-y divide-line">
            <li className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <div className="font-medium">{ME.name}</div>
                <div className="text-xs text-muted">Pedido de exemplo · Wishlist GA</div>
              </div>
              <span className="chip">{STAGES[0]}</span>
            </li>
            {inProgress.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <div className="font-medium">{r.brand} · {r.name}</div>
                  <div className="text-xs text-muted">{r.code} · {nf(r.points)} pts</div>
                </div>
                <span className="chip">{STAGES[r.stage - 1]}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider">Próximo encontro</h2>
            <Link href="/admin/agenda" className="text-xs font-semibold text-brand">Agenda</Link>
          </div>
          {next ? (
            <div className="flex gap-4">
              <div className="w-12 text-center">
                <div className="figure text-3xl">{dateParts(next.date).day}</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">{dateParts(next.date).month}</div>
              </div>
              <div>
                <div className="kicker">{EVENT_LABEL[next.kind]}</div>
                <div className="mt-1 text-sm font-medium">{next.title}</div>
                <div className="mt-1 text-xs text-muted">
                  {next.time} · {next.place} · {next.seatsTotal - next.seatsLeft}/{next.seatsTotal} inscritos
                </div>
              </div>
            </div>
          ) : <p className="text-sm text-muted">Nenhum evento agendado.</p>}
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider">Últimos comunicados</h2>
            <Link href="/admin/comunicados" className="text-xs font-semibold text-brand">Comunicados</Link>
          </div>
          <ul className="divide-y divide-line">
            {notices.slice(0, 3).map((n) => (
              <li key={n.id} className="py-2.5">
                <div className="kicker">{NOTICE_LABEL[n.kind]} · {formatDate(n.date)}</div>
                <div className="mt-1 text-sm">{n.title}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card mt-5 p-5">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider">Maiores volumes de venda</h2>
        <table className="w-full">
          <thead><tr><th className="th">#</th><th className="th">Corretor</th><th className="th text-right">VGV</th></tr></thead>
          <tbody className="divide-y divide-line">
            {top.map((b, i) => (
              <tr key={b.id}>
                <td className="td text-muted">{i + 1}</td>
                <td className="td font-semibold"><Link href={`/admin/corretores/${b.id}`} className="hover:text-brand">{b.name}</Link></td>
                <td className="td text-right font-semibold">{brl(b.vgvCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}