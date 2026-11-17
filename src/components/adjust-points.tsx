"use client";

import { useEffect, useRef } from "react";
import { adjustPoints } from "@/app/admin-actions";
import { Field, FormError, FormOk } from "@/components/form";
import { useFormAction } from "@/components/use-form-action";

export function AdjustPointsForm({ brokerId }: { brokerId: string }) {
  const { state, pending, onSubmit } = useFormAction(adjustPoints);
  const ref = useRef<HTMLFormElement>(null);
  // Depois de um ajuste bem-sucedido, limpa os campos; em caso de erro, mantém o que foi digitado.
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-3">
      <input type="hidden" name="brokerId" value={brokerId} />
      <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
        <Field label="Pontos" hint="Use − para debitar"><input className="input" name="points" inputMode="numeric" pattern="-?[0-9]+" required placeholder="ex.: 50 ou -20" /></Field>
        <Field label="Motivo (obrigatório)"><input className="input" name="reason" required minLength={5} maxLength={200} placeholder="ex.: Bônus da campanha de outubro" /></Field>
      </div>
      <FormError message={state.error} />
      <FormOk message={state.ok ? state.message : undefined} />
      <button className="btn disabled:opacity-60" disabled={pending}>{pending ? "Registrando…" : "Registrar ajuste"}</button>
    </form>
  );
}
