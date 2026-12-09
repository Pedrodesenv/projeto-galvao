"use client";

import { useMemo, useState } from "react";
import type { Partner } from "@/lib/parceiros";
import { DemoNote, Section } from "./admin-header";

type Audience = "todos" | "haus" | "ga" | "aniversariantes" | "lista";
type Sent = { id: string; at: string; title: string; audience: string; count: number; channels: string };

const AUDIENCE_LABEL: Record<Audience, string> = {
  todos: "Todos os corretores",
  haus: "Só Parceiros Haus",
  ga: "Só Parceiros GA",
  aniversariantes: "Aniversariantes do mês",
  lista: "Lista personalizada",
};

/** Número só com dígitos e DDI 55, para o link wa.me. */
const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.length >= 10 ? (d.startsWith("55") ? d : `55${d}`) : "";
};

export function NotificacoesAdmin({ partners }: { partners: Partner[] }) {
  const [audience, setAudience] = useState<Audience>("todos");
  const [picked, setPicked] = useState<string[]>([]);
  const [portal, setPortal] = useState(true);
  const [whats, setWhats] = useState(true);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [sent, setSent] = useState<Sent[]>([
    { id: "s1", at: "2027-04-12", title: "Inscrições abertas: treinamento Haus Artefacto", audience: "Todos os corretores", count: 11, channels: "Portal + WhatsApp" },
    { id: "s2", at: "2027-04-05", title: "Pontos de março creditados", audience: "Só Parceiros Haus", count: 7, channels: "Portal" },
  ]);
  const [queue, setQueue] = useState<Partner[] | null>(null);

  const month = new Date().getMonth() + 1;
  const recipients = useMemo(() => partners.filter((p) => {
    if (!p.active) return false;
    if (audience === "haus") return p.tier === "haus";
    if (audience === "ga") return p.tier === "ga";
    if (audience === "aniversariantes") return Number(p.birthday.slice(5, 7)) === month;
    if (audience === "lista") return picked.includes(p.id);
    return true;
  }), [partners, audience, picked, month]);

  const text = `*${title}*\n\n${body}${link ? `\n\n${link}` : ""}\n\n— Conexão GA · Galvão Amorim`;

  function send(e: React.FormEvent) {
    e.preventDefault();
    setSent([{ id: `s-${Date.now()}`, at: new Date().toISOString().slice(0, 10), title, audience: AUDIENCE_LABEL[audience],
      count: recipients.length, channels: [portal && "Portal", whats && "WhatsApp"].filter(Boolean).join(" + ") }, ...sent]);
    setQueue(whats ? recipients : null);
  }

  return (
    <>
      <DemoNote />

      <Section title="Nova notificação" className="mb-4">
        <form onSubmit={send} className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Para quem</label>
            <select className="input" value={audience} onChange={(e) => setAudience(e.target.value as Audience)}>
              {(Object.keys(AUDIENCE_LABEL) as Audience[]).map((a) => <option key={a} value={a}>{AUDIENCE_LABEL[a]}</option>)}
            </select></div>
          <fieldset><legend className="label">Canais</legend>
            <div className="flex gap-6 pt-2 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={portal} onChange={(e) => setPortal(e.target.checked)} /> Comunicado no portal</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={whats} onChange={(e) => setWhats(e.target.checked)} /> WhatsApp</label>
            </div></fieldset>

          {audience === "lista" && (
            <div className="md:col-span-2">
              <div className="label">Escolha os corretores</div>
              <div className="grid gap-1.5 sm:grid-cols-3">
                {partners.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm font-light">
                    <input type="checkbox" checked={picked.includes(p.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, p.id] : picked.filter((x) => x !== p.id))} />
                    {p.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="md:col-span-2"><label className="label">Título</label>
            <input required className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="md:col-span-2"><label className="label">Mensagem</label>
            <textarea required className="input min-h-28" value={body} onChange={(e) => setBody(e.target.value)} /></div>
          <div><label className="label">Link (opcional)</label>
            <input className="input" placeholder="https://..." value={link} onChange={(e) => setLink(e.target.value)} /></div>
          <div className="flex items-end justify-between gap-4">
            <span className="text-sm font-light text-muted">{recipients.length} destinatário(s)</span>
            <button className="btn" disabled={recipients.length === 0 || (!portal && !whats)}>Enviar</button>
          </div>
        </form>
      </Section>

      {queue && (
        <Section title="Envio pelo WhatsApp" className="mb-4">
          <p className="mb-4 text-sm font-light text-muted">
            Clique em cada corretor para abrir a conversa no WhatsApp com a mensagem pronta. O envio automático em massa usa a
            API oficial do WhatsApp Business (Meta) e será ativado quando a conta da Galvão Amorim for aprovada.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {queue.map((p) => {
              const n = waNumber(p.phone);
              return (
                <li key={p.id}>
                  {n ? (
                    <a target="_blank" rel="noreferrer" href={`https://wa.me/${n}?text=${encodeURIComponent(text)}`}
                      className="flex items-center justify-between border border-line px-3 py-2.5 text-sm hover:bg-surface-2">
                      {p.name}<span className="text-xs text-muted">Abrir ↗</span>
                    </a>
                  ) : (
                    <div className="flex items-center justify-between border border-line px-3 py-2.5 text-sm text-muted">
                      {p.name}<span className="text-xs">sem WhatsApp</span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <button type="button" className="mt-4 text-xs underline" onClick={() => setQueue(null)}>Concluir</button>
        </Section>
      )}

      <Section title="Enviadas">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Data</th><th className="th">Título</th><th className="th">Público</th><th className="th">Canais</th><th className="th text-right">Destinatários</th></tr></thead>
            <tbody className="divide-y divide-line">
              {sent.map((s) => (
                <tr key={s.id}>
                  <td className="td text-muted">{s.at.split("-").reverse().join("/")}</td>
                  <td className="td font-semibold">{s.title}</td>
                  <td className="td">{s.audience}</td>
                  <td className="td text-muted">{s.channels}</td>
                  <td className="td text-right">{s.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}