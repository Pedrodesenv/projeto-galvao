import { requireSection } from "@/lib/session";
import Link from "next/link";
import { ActiveToggle } from "@/components/active-toggle";
import { PageHeader, Pill } from "@/components/ui";
import { dateBR, getCampaigns } from "@/lib/data";

export default async function Campanhas() {
  await requireSection("/admin/campanhas");
  const campaigns = await getCampaigns();
  return (
    <>
      <PageHeader
        title="Campanhas"
        subtitle="Os pontos vêm de campanhas com prazo. A mais recente ativa aparece para os corretores."
        action={<Link href="/admin/campanhas/novo" className="btn">+ Nova campanha</Link>}
      />
      {campaigns.length === 0 ? (
        <p className="text-sm text-muted">Nenhuma campanha cadastrada ainda.</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line">
              <tr><th className="th">Campanha</th><th className="th">Período</th><th className="th text-right">Meta</th><th className="th">Situação</th><th className="th" /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-surface-2/60">
                  <td className="td font-semibold">{c.name}</td>
                  <td className="td text-muted">{dateBR(c.startsOn)} a {dateBR(c.endsOn)}</td>
                  <td className="td text-right">{c.goalPoints} pts</td>
                  <td className="td">{c.active ? <Pill tone="ok">Ativa</Pill> : <Pill>Encerrada</Pill>}</td>
                  <td className="td"><div className="flex items-center justify-end gap-2"><Link href={`/admin/campanhas/${c.id}`} className="btn-ghost">Editar</Link><ActiveToggle kind="campaign" id={c.id} active={c.active} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
