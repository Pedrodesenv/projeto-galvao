import Link from "next/link";
import { PageHeader, Stat, LevelBadge, Pill } from "@/components/ui";
import { availablePoints, brl, brlCompact, getBrokers, getCampaign, getLevels, getRequests, getRewards, levelFor } from "@/lib/data";
import { STATUS_LABEL } from "@/lib/types";

export default async function Dashboard() {
  const [brokers, levels, requests, rewards, campaign] = await Promise.all([
    getBrokers(), getLevels(), getRequests(), getRewards(), getCampaign(),
  ]);
  const active = brokers.filter((b) => b.active);
  const vgv = brokers.reduce((s, b) => s + b.vgvCents, 0);
  const open = requests.filter((r) => r.status === "novo" || r.status === "em_contato");
  const dist = levels.map((l) => ({ l, n: active.filter((b) => levelFor(b.salesInWindow, levels).id === l.id).length }));
  const max = Math.max(...dist.map((d) => d.n), 1);
  const top = [...brokers].sort((a, b) => b.vgvCents - a.vgvCents).slice(0, 5);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={campaign ? `Campanha ativa: ${campaign.name}` : "Nenhuma campanha ativa"} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Corretores ativos" value={active.length} hint={`${brokers.length} cadastrados`} />
        <Stat label="VGV comercializado" value={brlCompact(vgv)} hint={brl(vgv)} />
        <Stat label="Pontos em circulação" value={brokers.reduce((s, b) => s + availablePoints(b), 0)} />
        <Stat label="Trocas em aberto" value={open.length} hint={`${requests.filter((r) => r.status === "concluido").length} concluídas`} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider">Corretores por nível</h2>
          <div className="space-y-3">
            {dist.map(({ l, n }) => (
              <div key={l.id} className="flex items-center gap-3">
                <div className="w-24"><LevelBadge name={l.name} /></div>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${(n / max) * 100}%` }} />
                </div>
                <div className="w-6 text-right text-sm font-semibold">{n}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider">Pedidos de troca em aberto</h2>
            <Link href="/admin/pedidos" className="text-xs font-semibold text-brand">Ver fila</Link>
          </div>
          {open.length === 0 && <p className="text-sm text-muted">Nenhum pedido em aberto.</p>}
          <ul className="divide-y divide-line">
            {open.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <div className="font-semibold">{brokers.find((b) => b.id === r.brokerId)?.name}</div>
                  <div className="text-xs text-muted">{rewards.find((x) => x.id === r.rewardId)?.name} · {r.pointsCost} pts</div>
                </div>
                <Pill tone={r.status === "novo" ? "brand" : "info"}>{STATUS_LABEL[r.status]}</Pill>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card mt-4 p-5">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider">Maiores volumes de venda</h2>
        <table className="w-full">
          <thead><tr><th className="th">#</th><th className="th">Corretor</th><th className="th">Nível</th><th className="th text-right">VGV</th></tr></thead>
          <tbody className="divide-y divide-line">
            {top.map((b, i) => (
              <tr key={b.id}>
                <td className="td text-muted">{i + 1}</td>
                <td className="td font-semibold"><Link href={`/admin/corretores/${b.id}`} className="hover:text-brand">{b.name}</Link></td>
                <td className="td"><LevelBadge name={levelFor(b.salesInWindow, levels).name} /></td>
                <td className="td text-right font-semibold">{brl(b.vgvCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
