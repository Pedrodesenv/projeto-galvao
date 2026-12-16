import Link from "next/link";
import { PageHeader, Pill } from "@/components/ui";
import { availablePoints, getBrokers } from "@/lib/data";
import { pool } from "@/lib/db";

export default async function Corretores() {
  const [brokers, tiers] = await Promise.all([
    getBrokers(),
    pool.query(`select id::text as id, tier from brokers`).then((r) => new Map(r.rows.map((x) => [x.id, x.tier]))),
  ]);
  const list = [...brokers].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return (
    <>
      <PageHeader title="Corretores" subtitle="Cadastro, acesso e categoria" action={<Link href="/admin/corretores/novo" className="btn">+ Novo corretor</Link>} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-line">
            <tr>
              <th className="th">#</th><th className="th">Corretor</th><th className="th">Categoria</th>
              <th className="th text-right">Pontos</th><th className="th">Acesso</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((b, i) => (
              <tr key={b.id} className="transition hover:bg-surface-2/60">
                <td className="td text-muted">{i + 1}</td>
                <td className="td">
                  <Link href={`/admin/corretores/${b.id}`} className="font-semibold hover:text-brand">{b.name}</Link>
                  <div className="text-xs text-muted">{b.email}</div>
                </td>
                <td className="td">
                  {tiers.get(String(b.id)) === "haus"
                    ? <Pill tone="brand">Parceiro Haus</Pill>
                    : <Pill tone="muted">Parceiro GA</Pill>}
                </td>
                <td className="td text-right">{availablePoints(b)}{b.reserved > 0 && <span className="text-xs text-muted"> (+{b.reserved} reserv.)</span>}</td>
                <td className="td">{b.active ? <Pill tone="ok">Ativo</Pill> : <Pill tone="bad">Desativado</Pill>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs font-light text-muted">
        Para promover a Parceiro Haus, use <Link href="/admin/parceiros" className="underline">Parceiros GA e Haus</Link>.
      </p>
    </>
  );
}