"use client";

import { useState } from "react";
import type { Development } from "@/lib/conexao";
import { AHead, DemoLine, useToast } from "./ui";

const STATUS = { lancamento: "Lançamento", em_obras: "Em construção", entregue: "Entregue" } as const;
const FILES: [string, string, string, string][] = [["book", "Book digital", "10/01/2027", ".pdf"], ["tabela", "Tabela de vendas", "01/04/2027", ".pdf"], ["plantas", "Plantas", "10/01/2027", ".pdf"], ["material", "Material de divulgação", "18/03/2027", ".zip"]];

export function EmpreendimentosAdmin({ initial }: { initial: Development[] }) {
  const { say, node } = useToast();
  const [status, setStatus] = useState<Record<string, string>>({});
  const [dates, setDates] = useState<Record<string, string>>({});
  return (
    <>
      <AHead eyebrow="Empreendimentos" title="Materiais comerciais"
        sub="Ao substituir a tabela, a data de atualização muda no portal automaticamente."
        action={<button className="a-btn2" type="button" onClick={() => say("Na versão final, abre o formulário de edição.")}>Adicionar empreendimento</button>} />
      {initial.map((m) => (
        <section key={m.id} className="card flex flex-col gap-3.5 px-6 py-[22px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[19px] font-semibold">{m.name}</div>
              <div className="mt-0.5 text-[13px] text-muted">{m.district}</div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="a-lbl flex-row items-center gap-2.5">Etapa
                <select className="a-field w-[180px]" value={status[m.id] ?? STATUS[m.status]} onChange={(e) => { setStatus({ ...status, [m.id]: e.target.value }); say(`${m.name}: etapa alterada para ${e.target.value}.`); }}>
                  <option>Lançamento</option><option>Em construção</option><option>Entregue</option></select></label>
              <span className="a-upload">Foto da fachada</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="a-table min-w-[640px]">
              <thead><tr><th>Material</th><th>Atualizado em</th><th>Arquivo</th><th>Ação</th></tr></thead>
              <tbody>
                {FILES.map(([k, label, date, ext]) => {
                  const key = m.id + k;
                  return (
                    <tr key={k}>
                      <td className="font-semibold">{label}</td>
                      <td className="text-[13px]">{dates[key] ?? date}</td>
                      <td className="text-[13px] text-muted">{m.name.toLowerCase().replace(/ /g, "-")}-{k}{ext}</td>
                      <td><button className="a-btn2 a-sm" type="button" onClick={() => { setDates({ ...dates, [key]: new Date().toLocaleDateString("pt-BR") }); say(`${label} de ${m.name} atualizado. A data muda no portal.`); }}>Substituir arquivo</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <DemoLine />
      {node}
    </>
  );
}
