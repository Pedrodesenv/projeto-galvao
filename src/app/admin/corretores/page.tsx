import Link from "next/link";
import { PageHeader, LevelBadge, Pill } from "@/components/ui";
import { availablePoints, brl, getBrokers, getLevels, levelFor } from "@/lib/data";

export default async function Corretores() {
  const [brokers, levels] = await Promise.all([getBrokers(), getLevels()]);
  const ranked = [...brokers].sort((a, b) => b.vgvCents - a.vgvCents);

  return (
    <>
      <PageHeader title="Corretores" subtitle="Cadastro, acesso, desempenho e ranking" action={<Link href="/admin/corretores/novo" className="btn">+ Novo corretor</Link>} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead className="border-b border-line">
            <tr>
              <th className="th">#</th><th className="th">Corretor</th><th className="th">Nível</th>
              <th className="th text-right">Vendas (18m)</th><th className="th text-right">VGV</th>
              <th className="th text-right">Pontos</th><th className="th">Acesso</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ranked.map((b, i) => (
              <tr key={b.id} className="transition hover:bg-surface-2/60">
                <td className="td text-muted">{i + 1}</td>
                <td className="td">
                  <Link href={`/admin/corretores/${b.id}`} className="font-semibold hover:text-brand">{b.name}</Link>
                  <div className="text-xs text-muted">{b.email}</div>
                </td>
                <td className="td"><LevelBadge name={levelFor(b.salesInWindow, levels).name} /></td>
                <td className="td text-right">{b.salesInWindow}</td>
                <td className="td text-right font-semibold">{brl(b.vgvCents)}</td>
                <td className="td text-right">{availablePoints(b)}{b.reserved > 0 && <span className="text-xs text-muted"> (+{b.reserved} reserv.)</span>}</td>
                <td className="td">{b.active ? <Pill tone="ok">Ativo</Pill> : <Pill tone="bad">Desativado</Pill>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
