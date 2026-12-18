"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { formatCpf, formatPhone } from "@/lib/cadastro-rules";
import { enviarCadastro, type CadastroState } from "./actions";

const field =
  "w-full border border-line bg-white px-3.5 py-3 text-sm font-light text-ink outline-none placeholder:text-muted/70 focus:border-brand";
const label = "mb-1.5 block text-xs font-medium";

export function PrimeiroAcessoForm() {
  const [state, action, pending] = useActionState<CadastroState, FormData>(enviarCadastro, {});
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [rules, setRules] = useState(false);
  const [lgpd, setLgpd] = useState(false);

  if (state.ok) {
    return (
      <div className="w-full max-w-[414px] text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-full border border-brand text-brand">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
        </div>
        <h1 className="mt-6 text-[26px] font-medium tracking-tight">Estamos conferindo seu CRECI</h1>
        <p className="mt-3 text-[15px] font-light leading-relaxed">
          Recebemos seu cadastro. A equipe Galvão Amorim confere o CRECI no CRECI-PB e libera seu acesso. A senha provisória chega pelo WhatsApp ou e-mail informados.
        </p>
        <Link href="/login" className="mt-7 inline-block bg-side px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-side-ink">Voltar ao login</Link>
      </div>
    );
  }

  return (
    <form action={action} className="w-full max-w-[414px]">
      <Link href="/login" className="text-xs text-muted underline underline-offset-4">← Voltar ao login</Link>
      <div className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">Primeiro acesso</div>
      <h1 className="mb-2 mt-2 text-[26px] font-medium tracking-tight">Cadastre-se no Conexão GA</h1>
      <p className="mb-6 text-[13px] font-light text-muted">A equipe Galvão Amorim confere o seu CRECI e libera o acesso como Parceiro GA.</p>

      {/* Armadilha para robôs: fica fora da tela. */}
      <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <label htmlFor="name" className={label}>Nome completo</label>
      <input id="name" name="name" required autoComplete="name" maxLength={160} className={`${field} mb-4`} />

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="cpf" className={label}>CPF</label>
          <input id="cpf" name="cpf" required inputMode="numeric" placeholder="000.000.000-00" value={cpf}
            onChange={(e) => setCpf(formatCpf(e.target.value))} className={field} />
        </div>
        <div>
          <label htmlFor="creci" className={label}>Nº do CRECI-PB</label>
          <input id="creci" name="creci" required placeholder="00000-F" maxLength={10} className={field} />
        </div>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className={label}>E-mail</label>
          <input id="email" name="email" type="email" required autoComplete="email" maxLength={200} className={field} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>WhatsApp</label>
          <input id="phone" name="phone" required inputMode="tel" autoComplete="tel" placeholder="(83) 90000-0000" value={phone}
            onChange={(e) => setPhone(formatPhone(e.target.value))} className={field} />
        </div>
      </div>

      <label htmlFor="agency" className={label}>Imobiliária <span className="font-light text-muted">(opcional)</span></label>
      <input id="agency" name="agency" maxLength={160} className={`${field} mb-4`} />

      <label className="mb-3 flex items-start gap-3 text-[13px] font-light">
        <input type="checkbox" name="rules" checked={rules} onChange={(e) => setRules(e.target.checked)} className="mt-0.5 size-4 accent-ink" />
        <span>
          Li e aceito o regulamento do Conexão GA.{" "}
          <a href="/regulamento-conexao-ga.pdf" target="_blank" rel="noreferrer" className="text-brand underline underline-offset-4">Ler o regulamento</a>
        </span>
      </label>
      <label className="mb-6 flex items-start gap-3 text-[13px] font-light">
        <input type="checkbox" name="lgpd" checked={lgpd} onChange={(e) => setLgpd(e.target.checked)} className="mt-0.5 size-4 accent-ink" />
        <span>Autorizo o uso dos meus dados para a gestão do programa, nos termos da LGPD.</span>
      </label>

      {state.error && <p role="alert" className="mb-4 text-sm text-[#b3261e]">{state.error}</p>}

      <button type="submit" disabled={pending || !rules || !lgpd}
        className="w-full bg-ink py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-bg transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[#dcd5c9] disabled:text-[#5c5248]">
        {pending ? "Enviando…" : "Enviar cadastro"}
      </button>
    </form>
  );
}