"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const INFO = {
  primeiro: "Primeiro acesso: peça à equipe Galvão Amorim para liberar seu cadastro. Você receberá e-mail e senha para entrar e aceitar o regulamento.",
  senha: "Esqueceu a senha? Fale com a equipe Galvão Amorim para redefinir.",
} as const;

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState<keyof typeof INFO | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await authClient.signIn.email({ email, password });
    if (error) {
      setError("E-mail ou senha incorretos.");
      setLoading(false);
      return;
    }
    router.replace("/"); // a página inicial leva cada perfil para o seu lugar
    router.refresh();
  }

  const field =
    "w-full border border-[#dfd1bb] bg-white px-3.5 py-3 text-sm font-light text-[#2b2118] outline-none placeholder:text-[#a8967f] focus:border-[#8f5a3a]";

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Painel da marca */}
      <section className="relative flex flex-col justify-between bg-[#1a1410] px-8 py-10 text-white lg:px-10 lg:py-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-28" />

        <div className="my-14 lg:my-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#cf966a]">
            Programa de relacionamento · Ciclo 2026/2027
          </div>
          <h1 className="mt-4 text-5xl font-light uppercase tracking-[0.16em] lg:text-6xl">Conexão GA</h1>
          <p className="mt-6 max-w-[46ch] text-[15px] font-light leading-relaxed text-white/85">
            Conhecimento, relacionamento e experiências para quem apresenta e negocia os empreendimentos Galvão
            Amorim. Cada venda vira pontos para trocar na Wishlist GA.
          </p>
        </div>

        <nav className="hidden gap-8 text-[11px] font-medium uppercase tracking-[0.16em] text-white/70 lg:flex">
          <span>Wishlist GA</span>
          <span>Agenda de eventos</span>
          <span>Books &amp; tabelas</span>
        </nav>
      </section>

      {/* Formulário */}
      <section className="grid place-items-center bg-[#f4ece0] px-8 py-14 text-[#2b2118]">
        <form onSubmit={submit} className="w-full max-w-[342px]">
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a6a58]">
            Área restrita ao corretor parceiro
          </div>
          <h2 className="mb-7 mt-2 text-[26px] font-medium tracking-tight">Entrar no portal</h2>

          <label htmlFor="email" className="mb-1.5 block text-xs font-medium">E-mail</label>
          <input id="email" type="email" required autoComplete="email" placeholder="seu@email.com.br"
            value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mb-5`} />

          <label htmlFor="password" className="mb-1.5 block text-xs font-medium">Senha</label>
          <input id="password" type="password" required autoComplete="current-password" placeholder="Sua senha"
            value={password} onChange={(e) => setPassword(e.target.value)} className={`${field} mb-6`} />

          {error && <p role="alert" className="mb-4 text-sm text-[#b3261e]">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-[#1a1410] py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#2b2118] disabled:opacity-60">
            {loading ? "Entrando…" : "Entrar"}
          </button>

          <div className="mt-6 flex justify-between text-xs text-[#7a6a58]">
            <button type="button" onClick={() => setInfo("primeiro")} className="underline">Primeiro acesso</button>
            <button type="button" onClick={() => setInfo("senha")} className="underline">Esqueci minha senha</button>
          </div>

          {info && <p role="status" className="mt-4 text-xs font-light leading-relaxed text-[#2b2118]">{INFO[info]}</p>}

          <p className="mt-8 text-[11px] font-light leading-relaxed text-[#7a6a58]">
            Participam corretores com CRECI ativo que já intermediaram ao menos uma venda Galvão Amorim a partir de
            janeiro/2026. O cadastro é concluído com o aceite do regulamento.
          </p>
        </form>
      </section>
    </main>
  );
}