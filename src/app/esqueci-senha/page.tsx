"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotAction, type AuthState } from "@/app/auth-actions";
import { AuthShell, authBtn, authField } from "@/components/auth-shell";

const INIT: AuthState = { ok: false };

export default function EsqueciSenha() {
  const [state, action, loading] = useActionState(forgotAction, INIT);
  return (
    <AuthShell>
      <div className="w-full max-w-[342px]">
        <Link href="/login" className="text-xs text-muted underline underline-offset-4">← Voltar ao login</Link>
        <div className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Esqueci minha senha</div>
        {state.ok ? (
          <>
            <h2 className="mb-3 mt-2 text-[26px] font-semibold tracking-tight">Confira seu e-mail</h2>
            <p className="text-sm font-light leading-relaxed">Se houver um cadastro com esses dados, enviamos um link para o e-mail cadastrado. Ele vale por 1 hora. Veja também a caixa de spam.</p>
            <Link href="/login" className={`${authBtn} mt-7 inline-block text-center`}>Voltar ao login</Link>
          </>
        ) : (
          <form action={action}>
            <h2 className="mb-2 mt-2 text-[26px] font-semibold tracking-tight">Redefinir senha</h2>
            <p className="mb-6 text-sm font-light leading-relaxed text-muted">Informe seu CPF, CRECI ou e-mail. Enviamos um link para criar uma nova senha.</p>
            <label htmlFor="id" className="mb-1.5 block text-xs font-medium">CPF, CRECI ou e-mail</label>
            <input id="id" name="id" required autoComplete="username" className={`${authField} mb-6`} />
            {state.error && <p role="alert" className="mb-4 text-sm text-bad">{state.error}</p>}
            <button type="submit" disabled={loading} className={authBtn}>{loading ? "Enviando…" : "Enviar link"}</button>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
