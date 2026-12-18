"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginAction, type AuthState } from "@/app/auth-actions";

const INIT: AuthState = { ok: false };

export default function Login() {
  const router = useRouter();
  const [state, action, loading] = useActionState(loginAction, INIT);

  useEffect(() => {
    if (state.ok) {
      router.replace("/"); // a página inicial leva cada perfil para o seu lugar
      router.refresh();
    }
  }, [state.ok, router]);

  const field =
    "w-full border border-line bg-white px-3.5 py-3 text-sm font-light text-ink outline-none placeholder:text-muted/70 focus:border-brand";

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Painel da marca */}
      <section className="relative flex flex-col justify-between bg-side px-8 py-10 text-side-ink lg:px-10 lg:py-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-28" />

        <div className="my-14 lg:my-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand">
            Programa de relacionamento · Ciclo 2026/2027
          </div>
          <h1 className="mt-4 font-display text-5xl font-light uppercase tracking-[0.16em] lg:text-6xl">Conexão GA</h1>
          <p className="mt-6 max-w-[46ch] text-[15px] font-light leading-relaxed text-side-ink/85">
            Conhecimento, relacionamento e experiências para quem apresenta e negocia os empreendimentos Galvão
            Amorim. Cada venda vira pontos para trocar na Wishlist GA.
          </p>
        </div>

        <nav className="hidden gap-8 text-[11px] font-medium uppercase tracking-[0.16em] text-side-ink/70 lg:flex">
          <span>Wishlist GA</span>
          <span>Agenda de eventos</span>
          <span>Books &amp; tabelas</span>
        </nav>
      </section>

      {/* Formulário */}
      <section className="grid place-items-center bg-bg px-8 py-14 text-ink">
        <form action={action} className="w-full max-w-[342px]">
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
            Área restrita a corretores parceiros
          </div>
          <h2 className="mb-7 mt-2 text-[26px] font-semibold tracking-tight">Entrar no portal</h2>

          <label htmlFor="id" className="mb-1.5 block text-xs font-medium">CPF ou CRECI</label>
          <input id="id" name="id" type="text" required autoComplete="username" placeholder="000.000.000-00 ou CRECI"
            className={`${field} mb-5`} />

          <label htmlFor="password" className="mb-1.5 block text-xs font-medium">Senha</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" placeholder="Sua senha"
            className={`${field} mb-6`} />

          {state.error && <p role="alert" className="mb-4 text-sm text-[#b3261e]">{state.error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-ink py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-bg transition hover:opacity-90 disabled:opacity-60">
            {loading || state.ok ? "Entrando…" : "Entrar"}
          </button>

          <div className="mt-6 flex justify-between text-xs text-brand">
            <Link href="/primeiro-acesso" className="underline underline-offset-[3px]">Primeiro acesso</Link>
            <Link href="/esqueci-senha" className="underline underline-offset-[3px]">Esqueci minha senha</Link>
          </div>

          <p className="mt-8 text-[11px] font-light leading-relaxed text-brand">
            Corretores com CRECI ativo podem se cadastrar e entram como Parceiro GA. A primeira venda Galvão Amorim torna você Parceiro Haus.
          </p>
          <p className="mt-6 text-[11px] text-muted">
            É da equipe Galvão Amorim? <Link href="/equipe" className="underline underline-offset-[3px]">Acesse o painel</Link>
          </p>
        </form>
      </section>
    </main>
  );
}