"use client";

import { saveReward } from "@/app/admin-actions";
import { Field, FormError } from "@/components/form";
import { useFormAction } from "@/components/use-form-action";
import type { CampaignFull, Level, Reward } from "@/lib/types";

export function RewardForm({ reward, levels, campaigns }: { reward?: Reward; levels: Level[]; campaigns: CampaignFull[] }) {
  const { state, pending, onSubmit } = useFormAction(saveReward);
  return (
    <form onSubmit={onSubmit} className="card max-w-2xl space-y-4 p-5">
      {reward && <input type="hidden" name="id" value={reward.id} />}
      <Field label="Nome do prêmio"><input className="input" name="name" required minLength={3} defaultValue={reward?.name} /></Field>
      <Field label="Descrição"><textarea className="input min-h-20" name="description" maxLength={500} defaultValue={reward?.description} /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Valor em pontos"><input className="input" name="pointsCost" inputMode="numeric" pattern="[0-9]+" required defaultValue={reward?.pointsCost} /></Field>
        <Field label="Nível mínimo">
          <select className="input" name="minLevelId" defaultValue={reward?.minLevelId ?? levels[0]?.id}>
            {levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </Field>
        <Field label="Estoque" hint="Em branco = ilimitado"><input className="input" name="stock" inputMode="numeric" pattern="[0-9]*" defaultValue={reward?.stock ?? ""} /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Campanha (opcional)">
          <select className="input" name="campaignId" defaultValue={reward?.campaignId ?? ""}>
            <option value="">Sem campanha</option>
            {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Link da foto (opcional)"><input className="input" type="url" name="imageUrl" placeholder="https://…" defaultValue={reward?.imageUrl} /></Field>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={reward?.featured} /> Prêmio principal</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={reward?.active ?? true} /> Visível para os corretores</label>
      </div>
      <FormError message={state.error} />
      <button className="btn disabled:opacity-60" disabled={pending}>{pending ? "Salvando…" : reward ? "Salvar alterações" : "Cadastrar prêmio"}</button>
    </form>
  );
}
