"use client";

import { useState } from "react";
import Link from "next/link";
import type { SignupRow } from "@/lib/data";
import { AHead, ATable, Chips, Tag } from "./ui";
import { RosterActions } from "./signup-actions";

type Tab = "pend" | "ga" | "haus" | "todos";
const maskCpf = (c: string) => (c.length === 11 ? `***.${c.slice(3, 6)}.***-${c.slice(9)}` : "—");
const fmtPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : p || "—";
};
const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—");

export function CorretoresView({ roster }: { roster: SignupRow[] }) {
  const list = roster.filter((r) => r.status !== "recusado");
  const pendCount = list.filter((r) => r.status === "pendente").length;
  const [tab, setTab] = useState<Tab>(pendCount ? "pend" : "todos");
  const tierOf = (r: SignupRow): Exclude<Tab, "todos"> => (r.status === "pendente" ? "pend" : r.tier);
  const rows = list.filter((r) => tab === "todos" || tierOf(r) === tab);

  return (
    <>
      <AHead eyebrow="Corretores" title="Cadastros e categorias"
        sub="Aprove novos cadastros após conferir o CRECI e ajuste a categoria de cada parceiro."
        action={<>
          <Link href="/admin/corretores/novo" className="a-btn2">Novo corretor</Link>
          <a className="a-btn2" href="https://www.crecipb.gov.br/" target="_blank" rel="noopener noreferrer">Consultar CRECI-PB ↗</a>
        </>} />
      <Chips label="Filtro de corretores" value={tab} onChange={setTab}
        options={[["pend", `Aguardando aprovação · ${pendCount}`], ["ga", "Parceiros GA"], ["haus", "Parceiros Haus"], ["todos", "Todos"]]} />
      <ATable minWidth={980} head={["Corretor", "CPF", "CRECI", "Contato", "Cadastro", "Categoria", "Ações"]}>
        {rows.length === 0 && <tr><td colSpan={7} className="text-center text-muted">Nenhum corretor nesta lista.</td></tr>}
        {rows.map((r) => {
          const t = tierOf(r);
          return (
            <tr key={r.id}>
              <td>
                {r.status === "aprovado"
                  ? <Link href={`/admin/corretores/${r.id}`} className="block font-semibold hover:text-brand">{r.name}</Link>
                  : <span className="block font-semibold">{r.name}</span>}
                <span className="mt-0.5 block text-xs text-muted">{r.agency || "Autônomo"}{!r.active && " · acesso desativado"}</span>
              </td>
              <td>{maskCpf(r.cpf)}</td>
              <td>{r.creci || "—"}</td>
              <td className="text-[13px]">{fmtPhone(r.phone)}</td>
              <td className="text-[13px]">{fmtDate(r.requestedAt)}</td>
              <td><Tag tone={t === "pend" ? "pend" : t === "haus" ? "haus" : "ga"}>{t === "pend" ? "Aguardando" : t === "haus" ? "Parceiro Haus" : "Parceiro GA"}</Tag></td>
              <td><RosterActions id={r.id} status={r.status} tier={r.tier} email={r.email} phone={r.phone} /></td>
            </tr>
          );
        })}
      </ATable>
      <p className="m-0 text-xs text-muted">Ao aprovar, aparece a senha provisória para você enviar ao corretor (o envio automático por e-mail entra na integração). Ao promover a Parceiro Haus, ele passa a ver os resgates e eventos exclusivos.</p>
    </>
  );
}
