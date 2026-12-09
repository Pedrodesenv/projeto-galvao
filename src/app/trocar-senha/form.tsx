"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { trocarSenhaObrigatoria, type TrocaState } from "./actions";

export function TrocarSenhaForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState<TrocaState, FormData>(trocarSenhaObrigatoria, {});

  useEffect(() => {
    if (state.ok) {
      router.replace("/"); // a página inicial leva cada perfil para o seu lugar
      router.refresh();
    }
  }, [state.ok, router]);

  const field =
    "w-full border border-[#dfd1bb] bg-white px-3.5 py-3 text-sm font-light text-[#2b2118] outline-none placeholder:text-[#a8967f] focus:border-[#8f5a3a]";

  return (
    <form action={action} className="w-full max-w-[342px]">
      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a6a58]">Primeiro acesso</div>
      <h1 className="mb-3 mt-2 text-[26px] font-medium tracking-tight">Crie a sua senha</h1>
      <p className="mb-7 text-sm font-light leading-relaxed text-[#7a6a58]">
        Por segurança, troque a senha provisória enviada pela Galvão Amorim antes de continuar.
      </p>

      <label htmlFor="current" className="mb-1.5 block text-xs font-medium">Senha provisória</label>
      <input id="current" name="current" type="password" required autoComplete="current-password" className={`${field} mb-5`} />

      <label htmlFor="password" className="mb-1.5 block text-xs font-medium">Nova senha</label>
      <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password"
        placeholder="Pelo menos 8 caracteres" className={`${field} mb-5`} />

      <label htmlFor="confirm" className="mb-1.5 block text-xs font-medium">Confirme a nova senha</label>
      <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className={`${field} mb-6`} />

      {state.error && <p role="alert" className="mb-4 text-sm text-[#b3261e]">{state.error}</p>}

      <button type="submit" disabled={pending}
        className="w-full bg-[#1a1410] py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#2b2118] disabled:opacity-60">
        {pending ? "Salvando…" : "Salvar e entrar"}
      </button>
    </form>
  );
}