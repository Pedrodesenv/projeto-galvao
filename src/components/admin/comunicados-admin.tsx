"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ADMIN_COMS } from "@/lib/admin-demo";
import { AHead, ATable, DemoLine, Toggle, useToast } from "./ui";

export function ComunicadosAdmin() {
  const params = useSearchParams();
  const { say, node } = useToast();
  const [coms, setComs] = useState(ADMIN_COMS.map((c) => ({ ...c })));
  const [form, setForm] = useState(params.get("novo") === "1");
  const [f, setF] = useState({ tit: "", cat: "Avisos", pub: "Todos", car: false });
  const invalid = f.tit.trim().length < 4;
  return (
    <>
      <AHead eyebrow="Comunicados" title="Comunicados e destaques do início"
        sub={<>Marque &quot;Carrossel&quot; para o comunicado aparecer no banner do início do portal.</>}
        action={<button className="a-btn" type="button" onClick={() => setForm(true)}>Novo comunicado</button>} />
      {form && (
        <section className="a-form">
          <h2 className="text-[17px] font-semibold">Novo comunicado</h2>
          <label className="a-lbl">Título<input className="a-field" placeholder="Ex.: Tabelas de maio disponíveis" value={f.tit} onChange={(e) => setF({ ...f, tit: e.target.value })} /></label>
          <div className="a-fgrid">
            <label className="a-lbl">Categoria<select className="a-field" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}><option>Avisos</option><option>Novidades</option><option>Eventos</option><option>Programa</option></select></label>
            <label className="a-lbl">Público<select className="a-field" value={f.pub} onChange={(e) => setF({ ...f, pub: e.target.value })}><option>Todos</option><option>Parceiros GA</option><option>Parceiros Haus</option></select></label>
            <label className="a-lbl">Publicação<select className="a-field"><option>Publicar agora</option><option>Agendar data e hora</option></select></label>
          </div>
          <label className="a-lbl">Texto<textarea className="a-field" placeholder="Mensagem do comunicado" /></label>
          <div className="a-fgrid">
            <label className="a-lbl">Texto do botão<input className="a-field" placeholder="Ex.: Ver tabelas" /></label>
            <label className="a-lbl">Destino do botão<select className="a-field"><option>Empreendimentos</option><option>Agenda</option><option>Wishlist GA</option><option>Extrato</option><option>Regulamento</option><option>Link externo</option></select></label>
            <div className="a-lbl">Imagem de capa<span className="a-upload">Enviar imagem</span></div>
          </div>
          <label className="a-check"><input type="checkbox" checked={f.car} onChange={(e) => setF({ ...f, car: e.target.checked })} />Exibir no carrossel do início</label>
          <div className="flex flex-wrap gap-2">
            <button className="a-btn" type="button" disabled={invalid} onClick={() => {
              setComs([{ id: `k${Date.now()}`, title: f.tit, cat: f.cat, pub: f.pub, date: new Date().toLocaleDateString("pt-BR"), car: f.car }, ...coms]);
              setForm(false); setF({ ...f, tit: "", car: false });
              say(`Comunicado publicado para ${f.pub.toLowerCase()}${f.car ? ", com destaque no carrossel." : "."}`);
            }}>Publicar comunicado</button>
            <button className="a-btn2" type="button" onClick={() => setForm(false)}>Cancelar</button>
          </div>
        </section>
      )}
      <ATable minWidth={900} head={["Comunicado", "Categoria", "Público", "Data", "Carrossel", "Ações"]}>
        {coms.map((c) => (
          <tr key={c.id}>
            <td className="font-semibold">{c.title}</td>
            <td className="text-[13px]">{c.cat}</td>
            <td className="text-[13px]">{c.pub}</td>
            <td className="text-[13px]">{c.date}</td>
            <td><Toggle on={c.car} label={`Exibir "${c.title}" no carrossel`} onClick={() => setComs(coms.map((x) => (x.id === c.id ? { ...x, car: !x.car } : x)))} /></td>
            <td><div className="flex flex-wrap gap-1.5">
              <button className="a-btn2 a-sm" type="button" onClick={() => say("Na versão final, abre o formulário de edição.")}>Editar</button>
              <button className="a-btn2 a-sm" type="button" onClick={() => { setComs(coms.filter((x) => x.id !== c.id)); say("Comunicado arquivado."); }}>Arquivar</button>
            </div></td>
          </tr>
        ))}
      </ATable>
      <DemoLine />
      {node}
    </>
  );
}
