"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginAction, type AuthState } from "@/app/auth-actions";
import { AuthShell, authBtn, authField } from "@/components/auth-shell";

const INIT: AuthState = { ok: false };

/** Login da equipe Galvão Amorim (administrador, comercial, marketing): só e-mail e senha. */
export default function EquipeLogin() {
  const router = useRouter();
  const [state, action, loading] = useActionState(loginAction, INIT);
  useEffect(() => {
    if (state.ok) { router.replace("/"); router.refresh(); }
  }, [state.ok, router]);

  return (
    <AuthShell>
      <form action={action} className="w-full max-w-[342px]">
        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Painel Conexão GA · Equipe Galvão Amorim</div>
        <h2 className="mb-7 mt-2 text-[26px] font-semibold tracking-tight">Entrar no painel</h2>

        <label htmlFor="id" className="mb-1.5 block text-xs font-medium">E-mail</label>
        <input id="id" name="id" type="email" required autoComplete="username" placeholder="seu@galvaoamorim.com.br" className={`${authField} mb-5`} />

        <label htmlFor="password" className="mb-1.5 block text-xs font-medium">Senha</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" placeholder="Sua senha" className={`${authField} mb-6`} />

        {state.error && <p role="alert" className="mb-4 text-sm text-bad">{state.error.replace("Confira o CPF, o CRECI ou o e-mail e a senha.", "Confira o e-mail e a senha.")}</p>}

        <button type="submit" disabled={loading || state.ok} className={authBtn}>{loading || state.ok ? "Entrando…" : "Entrar"}</button>

        <div className="mt-6 flex justify-between text-xs text-brand">
          <Link href="/esqueci-senha" className="underline underline-offset-[3px]">Esqueci minha senha</Link>
          <Link href="/login" className="underline underline-offset-[3px]">Sou corretor</Link>
        </div>
        <p className="mt-8 text-[11px] font-light leading-relaxed text-muted">
          Acesso restrito à equipe. Novos usuários são cadastrados por um administrador em Usuários e permissões.
        </p>
      </form>
    </AuthShell>
  );
}
