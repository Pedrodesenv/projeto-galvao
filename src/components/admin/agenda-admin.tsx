"use client";
import { useState } from "react";
import { EVENT_KINDS, EVENT_LABEL, formatDate, type EventKind, type PortalEvent } from "@/lib/conexao";
import { DemoNote, Section } from "./admin-header";

export function AgendaAdmin({ initial }: { initial: PortalEvent[] }) {
  const [items, setItems] = useState(initial);
  const [f, setF] = useState({ kind: "educacao" as EventKind, date: "", title: "", time: "", place: "", seats: 30, invite: false, haus: false });

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    setItems([...items, { id: `e-${Date.now()}`, kind: f.kind, date: f.date, title: f.title, description: "", time: f.time,
      place: f.place, seatsTotal: f.seats, seatsLeft: f.seats, inviteOnly: f.invite, hausOnly: f.haus }].sort((a, b) => a.date.localeCompare(b.date)));
    setF({ ...f, title: "", date: "", time: "", place: "" });
  };

  return (
    <>
      <DemoNote />
      <Section title="Novo evento" className="mb-4"><form onSubmit={add} className="grid gap-4 md:grid-cols-4">
        <div><label className="label">Categoria</label>
          <select className="input" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as EventKind })}>
            {EVENT_KINDS.map((k) => <option key={k} value={k}>{EVENT_LABEL[k]}</option>)}</select></div>
        <div><label className="label">Data</label><input type="date" required className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
        <div><label className="label">Horário</label><input className="input" placeholder="19h" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></div>
        <div><label className="label">Vagas</label><input type="number" min={0} className="input" value={f.seats} onChange={(e) => setF({ ...f, seats: Number(e.target.value) })} /></div>
        <div className="md:col-span-2"><label className="label">Título</label><input required className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div className="md:col-span-2"><label className="label">Local</label><input className="input" value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-sm md:col-span-3">
          <input type="checkbox" checked={f.invite} onChange={(e) => setF({ ...f, invite: e.target.checked })} /> Exclusivo, por convite
          <input type="checkbox" className="ml-5" checked={f.haus} onChange={(e) => setF({ ...f, haus: e.target.checked })} /> Só para Parceiros Haus
        </label>
        <div className="md:text-right"><button className="btn">Criar evento</button></div>
      </form></Section>

      <Section title="Eventos"><div className="overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="th">Data</th><th className="th">Evento</th><th className="th">Categoria</th><th className="th">Local</th><th className="th text-right">Inscritos</th><th className="th" /></tr></thead>
          <tbody className="divide-y divide-line">
            {items.map((e) => (
              <tr key={e.id}>
                <td className="td text-muted">{formatDate(e.date)} · {e.time}</td>
                <td className="td font-semibold">{e.title}{e.inviteOnly && <span className="ml-2 text-[10px] uppercase text-muted">convite</span>}{e.hausOnly && <span className="ml-2 text-[10px] uppercase text-muted">só Haus</span>}</td>
                <td className="td">{EVENT_LABEL[e.kind]}</td>
                <td className="td text-muted">{e.place}</td>
                <td className="td text-right">{e.seatsTotal - e.seatsLeft} / {e.seatsTotal}</td>
                <td className="td text-right text-xs"><button className="underline" onClick={() => setItems(items.filter((x) => x.id !== e.id))}>Excluir</button></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </Section>
    </>
  );
}