"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { formatCpf, formatPhone } from "@/lib/cadastro-rules";
import { enviarCadastro, type CadastroState } from "./actions";

const field =
  "w-full border border-[#dfd1bb] bg-white px-3.5 py-3 text-sm font-light text-[#2b2118] outline-none placeholder:text-[#a8967f] focus:border-[#8f5a3a]";
const label = "mb-1.5 block text-xs font-medium";

export function PrimeiroAcessoForm() {
  const [state, action, pending] = useActionState<CadastroState, FormData>(enviarCadastro, {});
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [rules, setRules] = useState(false);
  const [lgpd, setLgpd] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (state.ok) {
      router.replace("/"); // a página inicial leva o corretor ao portal
      router.refresh();
    }
  }, [state.ok, router]);

  if (state.ok) {
    return (
      <div className="w-full max-w-[414px]">
        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a6a58]">Primeiro acesso</div>
        <h1 className="mb-3 mt-2 text-[26px] font-medium tracking-tight">Bem-vindo ao Conexão GA</h1>
        <p className="text-sm font-light leading-relaxed text-[#7a6a58]">Cadastro concluído. Abrindo o portal…</p>
        <Link href="/login" className="mt-8 inline-block text-xs underline underline-offset-4">Se não abrir, entre pelo login</Link>
      </div>
    );
  }

  return (
    <form action={action} className="w-full max-w-[414px]">
      <Link href="/login" className="text-xs text-[#7a6a58] underline underline-offset-4">← Voltar ao login</Link>
      <div className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a6a58]">Primeiro acesso</div>
      <h1 className="mb-2 mt-2 text-[26px] font-medium tracking-tight">Cadastre-se no Conexão GA</h1>
      <p className="mb-6 text-[13px] font-light text-[#7a6a58]">Seu acesso é liberado na hora, como Parceiro GA. A equipe Galvão Amorim confere o seu CRECI.</p>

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

      <label htmlFor="agency" className={label}>Imobiliária <span className="font-light text-[#7a6a58]">(opcional)</span></label>
      <input id="agency" name="agency" maxLength={160} className={`${field} mb-4`} />

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className={label}>Crie uma senha</label>
          <input id="password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password"
            placeholder="Pelo menos 8 caracteres" className={field} />
        </div>
        <div>
          <label htmlFor="confirm" className={label}>Confirme a senha</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className={field} />
        </div>
      </div>

      <label className="mb-3 flex items-start gap-3 text-[13px] font-light">
        <input type="checkbox" name="rules" checked={rules} onChange={(e) => setRules(e.target.checked)} className="mt-0.5 size-4 accent-[#1a1410]" />
        <span>
          Li e aceito o regulamento do Conexão GA.{" "}
          <a href="/regulamento-conexao-ga.pdf" target="_blank" rel="noreferrer" className="text-[#8f5a3a] underline underline-offset-4">Ler o regulamento</a>
        </span>
      </label>
      <label className="mb-6 flex items-start gap-3 text-[13px] font-light">
        <input type="checkbox" name="lgpd" checked={lgpd} onChange={(e) => setLgpd(e.target.checked)} className="mt-0.5 size-4 accent-[#1a1410]" />
        <span>Autorizo o uso dos meus dados para a gestão do programa, nos termos da LGPD.</span>
      </label>

      {state.error && <p role="alert" className="mb-4 text-sm text-[#b3261e]">{state.error}</p>}

      <button type="submit" disabled={pending || !rules || !lgpd}
        className="w-full bg-[#1a1410] py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#2b2118] disabled:cursor-not-allowed disabled:bg-[#dcd5c9] disabled:text-[#5c5248]">
        {pending ? "Criando acesso…" : "Cadastrar e entrar"}
      </button>
    </form>
  );
}