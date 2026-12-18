"use client";

import Link from "next/link";
import { useState } from "react";
import { createBroker, updateBroker } from "@/app/admin-actions";
import { Field, FormError, FormOk } from "@/components/form";
import { useFormAction } from "@/components/use-form-action";

type Initial = { id: string; name: string; email: string; phone: string; creci: string; cpf?: string };

/** Mostra a senha provisória uma única vez, com botão de copiar. */
export function TempPassword({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-brand/30 bg-brand-soft p-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">Senha provisória</div>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <code className="select-all text-xl font-bold tracking-wider">{value}</code>
        <button
          type="button"
          className="btn-ghost"
          onClick={async () => { try { await navigator.clipboard.writeText(value); setCopied(true); } catch { /* sem permissão de cópia: o texto já está selecionável */ } }}
        >
          {copied ? "Copiado ✓" : "Copiar"}
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">Ela aparece só agora. Envie ao corretor, que pode trocá-la em “Minha conta”.</p>
    </div>
  );
}

export function BrokerForm({ broker }: { broker?: Initial }) {
  const { state, pending, onSubmit } = useFormAction(broker ? updateBroker : createBroker);
  const created = !broker && state.ok;

  if (created) {
    return (
      <div className="card max-w-xl space-y-4 p-5">
        <FormOk message={state.message} />
        {state.tempPassword && <TempPassword value={state.tempPassword} />}
        <div className="flex gap-2">
          <Link href={`/admin/corretores/${state.brokerId}`} className="btn">Ver corretor</Link>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin/corretores/novo" className="btn-ghost">Cadastrar outro</a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`${broker ? "" : "card p-5"} max-w-xl space-y-4`}>
      {broker && <input type="hidden" name="id" value={broker.id} />}
      <Field label="Nome completo"><input className="input" name="name" required minLength={3} defaultValue={broker?.name} autoComplete="off" /></Field>
      <Field label="CPF (usado no login)"><input className="input" name="cpf" inputMode="numeric" placeholder="000.000.000-00" defaultValue={broker?.cpf} autoComplete="off" /></Field>
      <Field label="E-mail (recebe o link de redefinir senha)"><input className="input" type="email" name="email" required defaultValue={broker?.email} autoComplete="off" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Telefone"><input className="input" name="phone" defaultValue={broker?.phone} autoComplete="off" /></Field>
        <Field label="CRECI"><input className="input" name="creci" defaultValue={broker?.creci} autoComplete="off" /></Field>
      </div>
      <FormError message={state.error} />
      {broker && <FormOk message={state.ok ? state.message : undefined} />}
      <button className="btn disabled:opacity-60" disabled={pending}>{pending ? "Salvando…" : broker ? "Salvar alterações" : "Cadastrar corretor"}</button>
      {!broker && <p className="text-xs text-muted">O sistema gera uma senha provisória e mostra na próxima tela.</p>}
    </form>
  );
}
