"use client";

import { saveCampaign } from "@/app/admin-actions";
import { Field, FormError } from "@/components/form";
import { useFormAction } from "@/components/use-form-action";
import type { CampaignFull } from "@/lib/types";

export function CampaignForm({ campaign }: { campaign?: CampaignFull }) {
  const { state, pending, onSubmit } = useFormAction(saveCampaign);
  return (
    <form onSubmit={onSubmit} className="card max-w-xl space-y-4 p-5">
      {campaign && <input type="hidden" name="id" value={campaign.id} />}
      <Field label="Nome da campanha"><input className="input" name="name" required minLength={3} defaultValue={campaign?.name} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Início"><input className="input" type="date" name="startsOn" required defaultValue={campaign?.startsOn} /></Field>
        <Field label="Fim"><input className="input" type="date" name="endsOn" required defaultValue={campaign?.endsOn} /></Field>
      </div>
      <Field label="Meta de pontos" hint="Valor usado na barra de progresso do corretor"><input className="input" name="goalPoints" inputMode="numeric" pattern="[0-9]+" required defaultValue={campaign?.goalPoints} /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={campaign?.active ?? true} /> Campanha ativa</label>
      <FormError message={state.error} />
      <button className="btn disabled:opacity-60" disabled={pending}>{pending ? "Salvando…" : campaign ? "Salvar alterações" : "Criar campanha"}</button>
      <p className="text-xs text-muted">A regra de como a venda vira pontos será definida junto com a cliente.</p>
    </form>
  );
}
