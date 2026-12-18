import { requireSection } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import { availablePoints, brl, getBrokers, getLevels, getRequests, levelFor } from "@/lib/data";

export default async function Relatorios() {
  await requireSection("/admin/relatorios");
  const [brokers, levels, requests] = await Promise.all([getBrokers(), getLevels(), getRequests()]);
  const done = (id: string) => requests.filter((r) => r.brokerId === id && r.status === "concluido").reduce((s, r) => s + r.pointsCost, 0);

  return (
    <>
      <PageHeader title="Relatórios" subtitle="Vendas, pontos e trocas por corretor" action={<a href="/admin/relatorios/export" className="btn">Exportar planilha (CSV)</a>} />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead className="border-b border-line">
            <tr>{["Corretor", "Nível", "Vendas", "VGV", "Atendimentos", "Pontos", "Trocados"].map((h, i) => <th key={h} className={`th ${i > 1 ? "text-right" : ""}`}>{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {brokers.map((b) => (
              <tr key={b.id}>
                <td className="td font-semibold">{b.name}</td>
                <td className="td">{levelFor(b.salesInWindow, levels).name}</td>
                <td className="td text-right">{b.salesInWindow}</td>
                <td className="td text-right">{brl(b.vgvCents)}</td>
                <td className="td text-right">{b.attendances}</td>
                <td className="td text-right">{availablePoints(b)}</td>
                <td className="td text-right">{done(b.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
