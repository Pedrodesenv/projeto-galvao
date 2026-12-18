"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ADMIN_EVENTS, EV_ACC, EV_POOL, num, type EvAcc } from "@/lib/admin-demo";
import { AHead, ATable, DemoLine, Tag, useToast } from "./ui";

type Ev = (typeof ADMIN_EVENTS)[number];

export function AgendaAdmin({ canCreate = true }: { canCreate?: boolean }) {
  const params = useSearchParams();
  const { say, node } = useToast();
  const [extra, setExtra] = useState<Ev[]>([]);
  const [conf, setConf] = useState<Record<string, number>>({});
  const [sel, setSel] = useState("e2");
  const [form, setForm] = useState(canCreate && params.get("novo") === "1");
  const [f, setF] = useState({ tit: "", cat: "Educação", acc: "livre" as EvAcc, data: "", vagas: "", car: true });

  const all = [...ADMIN_EVENTS, ...extra];
  const pendOf = (e: Ev) => Math.max(0, e.pend - (conf[e.id] ?? 0));
  const cur = all.find((e) => e.id === sel) ?? all[0];
  const seed = all.indexOf(cur) * 7;
  const insc = Array.from({ length: cur.count }, (_, i) => {
    const name = EV_POOL[(seed + i * 3) % EV_POOL.length];
    const haus = cur.acc !== "livre" || (seed + i) % 3 !== 0;
    return { name, haus, isPend: i < pendOf(cur), phone: `(83) 9••••-${String(1000 + ((seed + i * 137) % 9000))}`, when: `${String(1 + ((seed + i * 5) % 27)).padStart(2, "0")}/04/2027` };
  });
  const invalid = f.tit.trim().length < 4;

  return (
    <>
      <AHead eyebrow="Eventos e treinamentos" title="Agenda e inscrições"
        action={canCreate ? <button className="a-btn" type="button" onClick={() => setForm(true)}>Novo evento</button> : undefined} />

      {form && (
        <section className="a-form">
          <h2 className="text-[17px] font-semibold">Novo evento</h2>
          <div className="a-fgrid">
            <label className="a-lbl col-span-full">Título<input className="a-field" placeholder="Ex.: Treinamento de produto: One Haus" value={f.tit} onChange={(e) => setF({ ...f, tit: e.target.value })} /></label>
            <label className="a-lbl">Tipo<select className="a-field" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}><option>Educação</option><option>Networking</option><option>Lifestyle</option></select></label>
            <label className="a-lbl">Acesso<select className="a-field" value={f.acc} onChange={(e) => setF({ ...f, acc: e.target.value as EvAcc })}><option value="livre">Evento livre (todos)</option><option value="haus">Parceiros Haus</option><option value="convite">Por convite</option></select></label>
            <label className="a-lbl">Data<input className="a-field" placeholder="dd/mm/aaaa" value={f.data} onChange={(e) => setF({ ...f, data: e.target.value })} /></label>
            <label className="a-lbl">Horário<input className="a-field" placeholder="19h" /></label>
            <label className="a-lbl">Local<input className="a-field" placeholder="Endereço ou local a confirmar" /></label>
            <label className="a-lbl">Vagas<input className="a-field" inputMode="numeric" placeholder="30" value={f.vagas} onChange={(e) => setF({ ...f, vagas: e.target.value })} /></label>
          </div>
          <label className="a-lbl">Descrição<textarea className="a-field" placeholder="O que o corretor vai encontrar no evento" /></label>
          <div className="a-fgrid">
            <label className="a-lbl">Palestrante ou anfitrião<input className="a-field" placeholder="Nome" /></label>
            <label className="a-lbl">Cargo ou descrição<input className="a-field" placeholder="Ex.: Arquitetura do projeto" /></label>
          </div>
          <label className="a-lbl">Programação (uma linha por item)<textarea className="a-field" placeholder={"19h · Boas-vindas\n19h15 · Apresentação do produto"} /></label>
          <div className="a-fgrid">
            <div className="a-lbl">Imagem de capa<span className="a-upload">Enviar imagem (1600 × 700 px)</span></div>
            <div className="a-lbl">Foto do palestrante<span className="a-upload">Enviar foto (quadrada)</span></div>
          </div>
          <label className="a-check"><input type="checkbox" checked={f.car} onChange={(e) => setF({ ...f, car: e.target.checked })} />Divulgar no carrossel do início do portal</label>
          <div className="flex flex-wrap gap-2">
            <button className="a-btn" type="button" disabled={invalid} onClick={() => {
              const e: Ev = { id: `x${Date.now()}`, date: f.data || "30/07/2027", cat: f.cat, title: f.tit, acc: f.acc, count: 0, total: num(f.vagas) || 30, pend: 0 };
              setExtra([...extra, e]); setSel(e.id); setForm(false); setF({ ...f, tit: "", data: "", vagas: "" });
              say(`Evento publicado na agenda${f.car ? " e no carrossel do início." : "."}`);
            }}>Publicar evento</button>
            <button className="a-btn2" type="button" onClick={() => setForm(false)}>Cancelar</button>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex max-w-[340px] flex-[1_1_260px] flex-col gap-2">
          {all.map((e) => (
            <button key={e.id} type="button" onClick={() => setSel(e.id)}
              className={`block w-full border px-4 py-3.5 text-left ${e.id === cur.id ? "border-ink bg-surface shadow-[inset_3px_0_0_var(--color-brand)]" : "border-line bg-bg"}`}>
              <span className="block text-xs font-semibold text-brand">{e.date.slice(0, 5)} · {EV_ACC[e.acc]}</span>
              <span className="mt-1 block text-[15px] font-semibold leading-snug">{e.title}</span>
              <span className="mt-1 block text-[13px] text-muted">{e.count} inscritos · {pendOf(e) ? `${pendOf(e)} a confirmar` : "todas confirmadas"}</span>
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-3.5">
          <section className="card flex flex-wrap items-center justify-between gap-4 px-[22px] py-5">
            <div>
              <div className="a-eyebrow">{cur.cat} · {cur.date} · {EV_ACC[cur.acc]}</div>
              <div className="mt-1.5 text-xl font-semibold">{cur.title}</div>
              <div className="mt-1 text-[13px] text-muted">{cur.count - pendOf(cur)} confirmadas · {pendOf(cur)} aguardando confirmação · {cur.total} vagas</div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button className="a-btn a-sm" type="button" disabled={pendOf(cur) === 0} onClick={() => { setConf({ ...conf, [cur.id]: cur.pend }); say("Inscrições confirmadas. Os corretores recebem o e-mail de confirmação."); }}>Confirmar pendentes</button>
              <button className="a-btn2 a-sm" type="button" onClick={() => say("Na versão final, baixa a lista de inscritos em CSV.")}>Exportar CSV</button>
            </div>
          </section>
          <ATable minWidth={760} head={["Inscrito", "Categoria", "Inscrição", "Status", "Ações"]}>
            {insc.length === 0 && <tr><td colSpan={5} className="text-center text-muted">Nenhuma inscrição ainda.</td></tr>}
            {insc.map((r, i) => (
              <tr key={i}>
                <td><span className="block font-semibold">{r.name}</span><span className="mt-0.5 block text-xs text-muted">{r.phone}</span></td>
                <td><Tag tone={r.haus ? "haus" : "ga"}>{r.haus ? "Parceiro Haus" : "Parceiro GA"}</Tag></td>
                <td className="text-[13px]">{r.when}</td>
                <td><Tag tone={r.isPend ? "pend" : "ok"}>{r.isPend ? "A confirmar" : "Confirmada"}</Tag></td>
                <td><div className="flex flex-wrap gap-1.5">
                  {r.isPend && <button className="a-btn a-sm" type="button" onClick={() => { setConf({ ...conf, [cur.id]: (conf[cur.id] ?? 0) + 1 }); say(`Inscrição de ${r.name} confirmada. E-mail enviado.`); }}>Confirmar</button>}
                  <button className="a-btn2 a-sm" type="button" aria-label={`Abrir conversa no WhatsApp com ${r.name}`} onClick={() => say(`Abre o WhatsApp de ${r.name} com a mensagem do evento pronta.`)}>WhatsApp</button>
                </div></td>
              </tr>
            ))}
          </ATable>
          <p className="m-0 text-xs leading-relaxed text-muted">Ao confirmar, o portal envia o e-mail de confirmação automaticamente. O botão WhatsApp abre a conversa com o corretor já com a mensagem do evento preenchida.</p>
          <DemoLine />
        </div>
      </div>
      {node}
    </>
  );
}
