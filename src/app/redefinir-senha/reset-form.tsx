"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetAction, type AuthState } from "@/app/auth-actions";
import { authBtn, authField } from "@/components/auth-shell";

const INIT: AuthState = { ok: false };

export function ResetForm({ token, invalid }: { token: string; invalid: boolean }) {
  const [state, action, loading] = useActionState(resetAction, INIT);
  const head = <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Nova senha</div>;

  if (invalid || !token) {
    return (
      <div className="w-full max-w-[342px]">
        {head}
        <h2 className="mb-3 mt-2 text-[26px] font-semibold tracking-tight">Link inválido ou expirado</h2>
        <p className="text-sm font-light leading-relaxed">Os links valem por 1 hora e só podem ser usados uma vez. Peça um novo.</p>
        <Link href="/esqueci-senha" className={`${authBtn} mt-7 inline-block text-center`}>Pedir novo link</Link>
      </div>
    );
  }
  if (state.ok) {
    return (
      <div className="w-full max-w-[342px]">
        {head}
        <h2 className="mb-3 mt-2 text-[26px] font-semibold tracking-tight">Senha alterada</h2>
        <p className="text-sm font-light leading-relaxed">Pronto. Entre com o seu CPF ou CRECI e a nova senha.</p>
        <Link href="/login" className={`${authBtn} mt-7 inline-block text-center`}>Ir para o login</Link>
      </div>
    );
  }
  return (
    <form action={action} className="w-full max-w-[342px]">
      {head}
      <h2 className="mb-6 mt-2 text-[26px] font-semibold tracking-tight">Crie sua nova senha</h2>
      <input type="hidden" name="token" value={token} />
      <label htmlFor="password" className="mb-1.5 block text-xs font-medium">Nova senha</label>
      <input id="password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="Pelo menos 8 caracteres" className={`${authField} mb-5`} />
      <label htmlFor="confirm" className="mb-1.5 block text-xs font-medium">Confirme a nova senha</label>
      <input id="confirm" name="confirm" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className={`${authField} mb-6`} />
      {state.error && <p role="alert" className="mb-4 text-sm text-bad">{state.error}</p>}
      <button type="submit" disabled={loading} className={authBtn}>{loading ? "Salvando…" : "Salvar nova senha"}</button>
    </form>
  );
}
