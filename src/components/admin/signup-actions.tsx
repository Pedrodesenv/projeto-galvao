"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { approveSignup, rejectSignup, setBrokerTier, type FormState } from "@/app/admin-actions";
import { TempPassword } from "@/components/broker-form";

/** Botões da linha do corretor: aprovar/recusar cadastro novo, ou mudar a faixa (GA/Haus). */
export function RosterActions({ id, status, tier, email, phone }: { id: string; status: string; tier: string; email: string; phone: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [granted, setGranted] = useState<string | null>(null);

  // Ao aprovar, a lista só atualiza quando a equipe fecha o aviso: senão a linha sumiria e a senha (mostrada uma vez) se perderia.
  const run = (fn: () => Promise<FormState>, onOk?: (r: FormState) => void) =>
    start(async () => {
      setError("");
      const r = await fn();
      if (!r.ok) { setError(r.error ?? "Erro."); return; }
      if (onOk) onOk(r); else router.refresh();
    });

  if (granted) {
    const wa = phone ? `https://wa.me/55${phone.replace(/\D/g, "").replace(/^55/, "")}` : null;
    return (
      <div className="max-w-sm space-y-2 text-left">
        <TempPassword value={granted} />
        <p className="text-xs text-muted">Login: <b>{email}</b>, CPF ou CRECI.{wa && <> <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">Abrir WhatsApp</a></>}</p>
        <button className="a-btn2 a-sm" onClick={() => { setGranted(null); router.refresh(); }}>Já anotei, fechar</button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {status === "pendente" && (
        <>
          <button className="a-btn a-sm" disabled={pending} onClick={() => run(() => approveSignup(id), (r) => setGranted(r.tempPassword ?? null))}>Aprovar</button>
          <button className="a-btn2 a-sm" disabled={pending} onClick={() => { if (confirm("Recusar este cadastro?")) run(() => rejectSignup(id)); }}>Recusar</button>
        </>
      )}
      {status === "aprovado" && (
        <button className="a-btn2 a-sm" disabled={pending} onClick={() => run(() => setBrokerTier(id, tier === "haus" ? "ga" : "haus"))}>
          {tier === "haus" ? "Alterar para GA" : "Promover a Haus"}
        </button>
      )}
      {error && <span role="alert" className="text-xs text-bad">{error}</span>}
    </div>
  );
}
