"use client";
import { useState } from "react";
import { RULES_VERSION, formatDate } from "@/lib/conexao";
import { DemoNote, Section } from "./admin-header";

export function RegulamentoAdmin() {
  const [file, setFile] = useState("");
  const [version, setVersion] = useState("v.03");

  return (
    <>
      <DemoNote />
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Versão em vigor">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Versão</dt><dd className="font-semibold">{RULES_VERSION.version}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Arquivo</dt><dd className="font-semibold">regulamento-conexao-ga.pdf</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Ciclo</dt><dd className="font-semibold">16/12/2026 a 31/12/2027</dd></div>
          </dl>
          <a href="/regulamento-conexao-ga.pdf" target="_blank" className="btn-ghost mt-4 inline-flex text-xs">Abrir PDF atual</a>
        </Section>

        <Section title="Publicar nova versão">
          <label className="label">Identificação da versão</label>
          <input className="input mb-4" value={version} onChange={(e) => setVersion(e.target.value)} />
          <label className="label">Arquivo (PDF)</label>
          <label className="btn-ghost inline-flex cursor-pointer text-xs">
            Escolher PDF
            <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
          </label>
          <p className="mt-2 text-xs text-muted">{file || "Nenhum arquivo escolhido"}</p>
          <p className="mt-4 text-xs text-muted">Ao publicar, os corretores precisam aceitar a nova versão no próximo acesso.</p>
          <button className="btn mt-4" disabled={!file}>Publicar versão {version}</button>
        </Section>
      </div>

      <Section title="Aceites" className="mt-4">
        <p className="text-sm text-muted">Aqui aparecerá quem já aceitou a versão {RULES_VERSION.version} e quando ({formatDate(RULES_VERSION.acceptedAt)} é um exemplo). Depende da integração com os corretores do Datacrazy.</p>
      </Section>
    </>
  );
}