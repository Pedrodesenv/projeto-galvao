"use client";

import { useState, useTransition } from "react";
import { alterarAcesso } from "@/app/admin/cadastros/actions";
import { formatCpf, formatPhone } from "@/lib/cadastro-rules";
import { Section } from "./admin-header";

export type Signup = {
  id: string; name: string; cpf: string; creci: string; email: string; phone: string;
  agency: string | null; createdAt: string; reviewed: boolean; status: "pendente" | "aprovado" | "recusado";
};

const fmt = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

export function CadastrosAdmin({ items, canEdit }: { items: Signup[]; canEdit: boolean }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"todos" | "ativos" | "desativados">("todos");

  const shown = items.filter((s) => filter === "todos" || (filter === "ativos" ? s.status !== "recusado" : s.status === "recusado"));

  const toggle = (s: Signup, ativo: boolean) => {
    const msg = ativo ? `Reativar o acesso de ${s.name}?` : `Desativar o acesso de ${s.name}? Ele sai do portal na hora.`;
    if (!window.confirm(msg)) return;
    start(async () => {
      const r = await alterarAcesso(s.id, ativo);
      setError(r.ok ? "" : r.error ?? "Não foi possível alterar.");
    });
  };

  return (
    <Section title="Corretores cadastrados pelo primeiro acesso" className="mt-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {(["todos", "ativos", "desativados"] as const).map((k) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`chip ${filter === k ? "chip-on" : ""}`}>
            {k === "todos" ? "Todos" : k === "ativos" ? "Com acesso" : "Desativados"}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-bad">{error}</p>}
      {shown.length === 0 ? (
        <p className="text-sm font-light text-muted">Nenhum cadastro aqui.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr>
              <th className="th">Data</th><th className="th">Corretor</th><th className="th">CPF</th><th className="th">CRECI</th>
              <th className="th">WhatsApp</th><th className="th">Imobiliária</th><th className="th">Acesso</th><th className="th" />
            </tr></thead>
            <tbody className="divide-y divide-line">
              {shown.map((s) => (
                <tr key={s.id}>
                  <td className="td text-muted">{fmt(s.createdAt)}</td>
                  <td className="td"><div className="font-semibold">{s.name}</div><div className="text-xs text-muted">{s.email}</div></td>
                  <td className="td text-muted">{formatCpf(s.cpf)}</td>
                  <td className="td">{s.creci}{!s.reviewed && <span className="ml-2 text-[10px] uppercase text-brand">conferir</span>}</td>
                  <td className="td text-muted">{formatPhone(s.phone)}</td>
                  <td className="td text-muted">{s.agency ?? "—"}</td>
                  <td className="td">
                    <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${s.status === "recusado" ? "border border-ink/40" : "bg-ink text-bg"}`}>
                      {s.status === "recusado" ? "Desativado" : "Ativo"}
                    </span>
                  </td>
                  <td className="td whitespace-nowrap text-right text-xs">
                    {canEdit ? (
                      s.status === "recusado"
                        ? <button disabled={busy} className="underline disabled:opacity-50" onClick={() => toggle(s, true)}>Reativar</button>
                        : <span className="space-x-3">
                            {!s.reviewed && (
                              <button disabled={busy} className="font-semibold underline disabled:opacity-50"
                                onClick={() => start(async () => { const r = await alterarAcesso(s.id, true); setError(r.ok ? "" : r.error ?? ""); })}>
                                CRECI ok
                              </button>
                            )}
                            <button disabled={busy} className="underline disabled:opacity-50" onClick={() => toggle(s, false)}>Desativar</button>
                          </span>
                    ) : <span className="text-muted">Só administrador altera</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-xs font-light text-muted">
        O corretor entra na hora como Parceiro GA. Confira o CRECI no site do CRECI-PB; se estiver inativo, desative o acesso.
        Se estiver ativo, clique em “CRECI ok” para tirar o aviso “conferir”.
      </p>
    </Section>
  );
}