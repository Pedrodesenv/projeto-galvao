"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="card w-full max-w-sm p-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="mx-auto mb-6 w-48 rounded-md" />
        <h1 className="text-center text-lg font-extrabold uppercase tracking-tight">Portal do Corretor</h1>
        <p className="mb-6 mt-1 text-center text-sm text-muted">Entre com seu e-mail e senha.</p>

        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted" htmlFor="email">E-mail</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-brand" />

        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted" htmlFor="password">Senha</label>
        <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="mb-4 w-full rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-brand" />

        {error && <p role="alert" className="mb-4 text-sm text-bad">{error}</p>}

        <button type="submit" disabled={loading} className="btn w-full justify-center disabled:opacity-60">{loading ? "Entrando…" : "Entrar"}</button>
        <p className="mt-4 text-center text-xs text-muted">Esqueceu a senha? Fale com a equipe Galvão Amorim.</p>
      </form>
    </main>
  );
}
