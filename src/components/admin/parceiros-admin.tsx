"use client";

import { useMemo, useState } from "react";
import { formatDate } from "@/lib/conexao";
import type { Partner } from "@/lib/parceiros";
import { TIER_LABEL, type Tier } from "@/lib/tier-shared";
import { DemoNote, Section } from "./admin-header";

const EMPTY = { name: "", cpf: "", creci: "", email: "", phone: "", birthday: "", tier: "ga" as Tier };

/** Senha provisória legível: o corretor troca no primeiro acesso. */
function tempPassword() {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const buf = new Uint32Array(10);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => abc[n % abc.length]).join("");
}

export function ParceirosAdmin({ initial }: { initial: Partner[] }) {
  const [items, setItems] = useState(initial);
  const [f, setF] = useState(EMPTY);
  const [filter, setFilter] = useState<Tier | "todos" | "promover">("todos");
  const [q, setQ] = useState("");
  const [created, setCreated] = useState<{ name: string; email: string; password: string } | null>(null);

  const shown = useMemo(() => {
    let l = items;
    if (filter === "promover") l = l.filter((x) => x.tier === "ga" && x.salesInSienge > 0);
    else if (filter !== "todos") l = l.filter((x) => x.tier === filter);
    const t = q.trim().toLowerCase();
    return t ? l.filter((x) => x.name.toLowerCase().includes(t) || x.email.includes(t)) : l;
  }, [items, filter, q]);

  const toPromote = items.filter((x) => x.tier === "ga" && x.salesInSienge > 0).length;

  function add(e: React.FormEvent) {
    e.preventDefault();
    const password = tempPassword();
    setItems([{ id: `p-${Date.now()}`, ...f, salesInSienge: 0, mustChangePassword: true, active: true }, ...items]);
    setCreated({ name: f.name, email: f.email, password });
    setF(EMPTY);
  }

  function setTier(id: string, tier: Tier) {
    const x = items.find((i) => i.id === id);
    if (!x) return;
    const msg = tier === "haus"
      ? `Promover ${x.name} a Parceiro Haus? Ele passa a ter acesso completo e vê a tela "Bem-vindo à Haus" no próximo acesso.`
      : `Voltar ${x.name} para Parceiro GA?`;
    if (window.confirm(msg)) setItems(items.map((i) => (i.id === id ? { ...i, tier } : i)));
  }

  return (
    <>
      <DemoNote />

      <Section title="Novo corretor" className="mb-4">
        <form onSubmit={add} className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2"><label className="label">Nome completo</label>
            <input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="label">CPF</label>
            <input required className="input" inputMode="numeric" placeholder="000.000.000-00" value={f.cpf} onChange={(e) => setF({ ...f, cpf: e.target.value })} /></div>
          <div><label className="label">CRECI</label>
            <input required className="input" value={f.creci} onChange={(e) => setF({ ...f, creci: e.target.value })} /></div>
          <div className="md:col-span-2"><label className="label">E-mail (login)</label>
            <input required type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label">WhatsApp</label>
            <input className="input" inputMode="tel" placeholder="(83) 90000-0000" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          <div><label className="label">Aniversário</label>
            <input type="date" className="input" value={f.birthday} onChange={(e) => setF({ ...f, birthday: e.target.value })} /></div>
          <div><label className="label">Categoria</label>
            <select className="input" value={f.tier} onChange={(e) => setF({ ...f, tier: e.target.value as Tier })}>
              <option value="ga">Parceiro GA (ainda não vendeu)</option>
              <option value="haus">Parceiro Haus (já vendeu)</option>
            </select></div>
          <p className="self-end text-xs font-light text-muted md:col-span-2">
            O sistema gera uma senha provisória. No primeiro acesso, o corretor é obrigado a trocá-la.
          </p>
          <div className="self-end md:text-right"><button className="btn">Cadastrar corretor</button></div>
        </form>

        {created && (
          <div role="status" className="mt-5 border border-line bg-surface-2 p-4 text-sm">
            <div className="font-medium">Cadastro criado: {created.name}</div>
            <div className="mt-2 font-light">Login: <b className="font-medium">{created.email}</b> · Senha provisória: <code className="bg-surface px-1.5 py-0.5">{created.password}</code></div>
            <p className="mt-2 text-xs font-light text-muted">Envie estas credenciais ao corretor por um canal seguro. A senha deixa de valer depois da troca obrigatória no primeiro acesso.</p>
            <button type="button" className="mt-3 text-xs underline" onClick={() => setCreated(null)}>Fechar</button>
          </div>
        )}
      </Section>

      <Section title="Corretores parceiros">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {([["todos", `Todos · ${items.length}`], ["ga", `Parceiro GA · ${items.filter((x) => x.tier === "ga").length}`],
            ["haus", `Parceiro Haus · ${items.filter((x) => x.tier === "haus").length}`], ["promover", `GA com venda no Sienge · ${toPromote}`]] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={`chip ${filter === k ? "chip-on" : ""}`}>{l}</button>
          ))}
          <input className="input ml-auto max-w-64" placeholder="Buscar por nome ou e-mail" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr>
              <th className="th">Corretor</th><th className="th">CRECI</th><th className="th">Aniversário</th>
              <th className="th">Categoria</th><th className="th text-right">Vendas no Sienge</th><th className="th">Acesso</th><th className="th" />
            </tr></thead>
            <tbody className="divide-y divide-line">
              {shown.map((x) => (
                <tr key={x.id}>
                  <td className="td"><div className="font-semibold">{x.name}</div><div className="text-xs text-muted">{x.email}</div></td>
                  <td className="td text-muted">{x.creci}</td>
                  <td className="td text-muted">{x.birthday ? formatDate(x.birthday).slice(0, 5) : "—"}</td>
                  <td className="td">
                    <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${x.tier === "haus" ? "bg-ink text-bg" : "border border-ink/40"}`}>
                      {TIER_LABEL[x.tier]}
                    </span>
                  </td>
                  <td className={`td text-right ${x.tier === "ga" && x.salesInSienge > 0 ? "font-semibold text-brand" : ""}`}>{x.salesInSienge}</td>
                  <td className="td text-xs text-muted">{x.mustChangePassword ? "Aguardando troca de senha" : "Ativo"}</td>
                  <td className="td space-x-3 whitespace-nowrap text-right text-xs">
                    {x.tier === "ga"
                      ? <button className="font-semibold underline" onClick={() => setTier(x.id, "haus")}>Promover a Parceiro Haus</button>
                      : <button className="underline" onClick={() => setTier(x.id, "ga")}>Voltar para GA</button>}
                    <button className="underline" onClick={() => { setItems(items.map((i) => i.id === x.id ? { ...i, mustChangePassword: true } : i)); setCreated({ name: x.name, email: x.email, password: tempPassword() }); }}>
                      Nova senha
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs font-light text-muted">
          A promoção é feita pelo admin após conferir a primeira venda efetivada. Em destaque, corretores ainda GA que já têm venda registrada no Sienge.
        </p>
      </Section>
    </>
  );
}