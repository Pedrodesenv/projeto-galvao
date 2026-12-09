"use client";
import { useState } from "react";
import { NOTICE_KINDS, NOTICE_LABEL, formatDate, type Notice, type NoticeKind } from "@/lib/conexao";
import { DemoNote, Section } from "./admin-header";

export function ComunicadosAdmin({ initial }: { initial: Notice[] }) {
  const [items, setItems] = useState(initial.map((n) => ({ ...n, published: true })));
  const [f, setF] = useState({ kind: "aviso" as NoticeKind, title: "", body: "", ctaLabel: "", ctaHref: "", haus: false });

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    setItems([{ id: `n-${Date.now()}`, kind: f.kind, date: new Date().toISOString().slice(0, 10), title: f.title, body: f.body,
      ctaLabel: f.ctaLabel || undefined, ctaHref: f.ctaHref || undefined, read: false, hausOnly: f.haus, published: true }, ...items]);
    setF({ kind: "aviso", title: "", body: "", ctaLabel: "", ctaHref: "", haus: false });
  };

  return (
    <>
      <DemoNote />
      <Section title="Novo comunicado" className="mb-4"><form onSubmit={add} className="grid gap-4 md:grid-cols-[180px_1fr]">
        <div>
          <label className="label">Categoria</label>
          <select className="input" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as NoticeKind })}>
            {NOTICE_KINDS.map((k) => <option key={k} value={k}>{NOTICE_LABEL[k]}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Título</label>
          <input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <label className="label">Texto</label>
          <textarea className="input min-h-24" required value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
        </div>
        <div>
          <label className="label">Texto do botão (opcional)</label>
          <input className="input" value={f.ctaLabel} onChange={(e) => setF({ ...f, ctaLabel: e.target.value })} />
        </div>
        <div>
          <label className="label">Link do botão</label>
          <input className="input" value={f.ctaHref} onChange={(e) => setF({ ...f, ctaHref: e.target.value })} />
        </div>
        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input type="checkbox" checked={f.haus} onChange={(e) => setF({ ...f, haus: e.target.checked })} /> Só para Parceiros Haus
        </label>
        <div className="md:col-span-2"><button className="btn">Publicar comunicado</button></div>
      </form></Section>

      <Section title="Comunicados"><div className="overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="th">Data</th><th className="th">Categoria</th><th className="th">Título</th><th className="th">Status</th><th className="th" /></tr></thead>
          <tbody className="divide-y divide-line">
            {items.map((n) => (
              <tr key={n.id}>
                <td className="td text-muted">{formatDate(n.date)}</td>
                <td className="td">{NOTICE_LABEL[n.kind]}</td>
                <td className="td font-semibold">{n.title}{n.hausOnly && <span className="ml-2 text-[10px] uppercase text-muted">só Haus</span>}</td>
                <td className="td">{n.published ? "Publicado" : "Rascunho"}</td>
                <td className="td space-x-3 text-right text-xs">
                  <button className="underline" onClick={() => setItems(items.map((x) => x.id === n.id ? { ...x, published: !x.published } : x))}>
                    {n.published ? "Despublicar" : "Publicar"}
                  </button>
                  <button className="underline" onClick={() => setItems(items.filter((x) => x.id !== n.id))}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </Section>
    </>
  );
}