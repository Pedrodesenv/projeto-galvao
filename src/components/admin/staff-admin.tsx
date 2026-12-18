"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createStaffUser, updateStaffUser } from "@/app/admin-actions";
import { TempPassword } from "@/components/broker-form";
import { FormError, FormOk } from "@/components/form";
import { useFormAction } from "@/components/use-form-action";
import { ROLE_LABEL, STAFF_ROLES, type StaffRole } from "@/lib/access";

export type StaffRow = { id: string; name: string; email: string; role: StaffRole; active: boolean };

export function NewStaffForm() {
  const { state, pending, onSubmit } = useFormAction(createStaffUser);
  return (
    <form onSubmit={onSubmit} className="a-form">
      <h2 className="text-[17px] font-semibold">Convidar usuário</h2>
      <div className="a-fgrid">
      <label className="a-lbl" htmlFor="sn">Nome<input id="sn" name="name" required className="a-field" /></label>
      <label className="a-lbl" htmlFor="se">E-mail<input id="se" name="email" type="email" required className="a-field" /></label>
      <label className="a-lbl" htmlFor="sr">Perfil
        <select id="sr" name="role" className="a-field" defaultValue="comercial">
          {STAFF_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
        </select></label>
      </div>
      <div><button className="a-btn" disabled={pending}>{pending ? "Criando…" : "Criar acesso"}</button></div>
      <div className="space-y-3">
        <FormError message={state.error} />
        {state.ok && <FormOk message={state.message} />}
        {state.ok && state.tempPassword && <TempPassword value={state.tempPassword} />}
      </div>
    </form>
  );
}

export function StaffRowActions({ row, self }: { row: StaffRow; self: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = (patch: { role?: StaffRole; active?: boolean }) =>
    start(async () => {
      setError("");
      const r = await updateStaffUser(row.id, patch);
      if (!r.ok) setError(r.error ?? "Erro.");
      router.refresh();
    });
  if (self) return <span className="text-xs text-muted">Você</span>;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <select aria-label={`Perfil de ${row.name}`} className="a-field !min-h-9 !w-auto text-sm" value={row.role} disabled={pending} onChange={(e) => run({ role: e.target.value as StaffRole })}>
        {STAFF_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
      </select>
      <button className="a-btn2 a-sm" disabled={pending} onClick={() => run({ active: !row.active })}>{row.active ? "Desativar" : "Reativar"}</button>
      {error && <span role="alert" className="text-xs text-bad">{error}</span>}
    </div>
  );
}

/** Botão "Convidar usuário" que abre o formulário. */
export function InviteToggle() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="a-eyebrow">Usuários do painel</div>
          <h1 className="a-h1">Equipe e permissões</h1>
          <p className="a-sub">Cada pessoa acessa só as áreas do seu perfil. Toda alteração de pontos e categorias fica registrada com o nome de quem fez.</p>
        </div>
        {!open && <button className="a-btn" type="button" onClick={() => setOpen(true)}>Convidar usuário</button>}
      </div>
      {open && <NewStaffForm />}
    </>
  );
}
