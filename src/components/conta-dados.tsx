"use client";

import { useState } from "react";

/**
 * Dados pessoais em "Minha conta" (DEMONSTRAÇÃO: os valores vivem só na tela).
 * Na integração, grava nas colunas do cadastro do corretor.
 */
export function ContaDados({ name, email }: { name: string; email: string }) {
  const [f, setF] = useState({
    name, email, phone: "(83) 99999-0000", birthday: "1989-12-09", cpf: "***.***.***-**", creci: "12345-PB",
    city: "João Pessoa", agency: "", instagram: "", pix: "",
  });
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { setF({ ...f, [k]: e.target.value }); setSaved(false); };

  return (
    <section className="card mb-6 p-6">
      <h2 className="text-lg font-normal">Informações pessoais</h2>
      <p className="mt-1 text-xs font-light text-muted">CPF e CRECI são conferidos pela Galvão Amorim e só a equipe altera.</p>
      <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }} className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2"><label className="label">Nome completo</label><input className="input" value={f.name} onChange={set("name")} /></div>
        <div><label className="label">Data de aniversário</label><input type="date" className="input" value={f.birthday} onChange={set("birthday")} /></div>
        <div><label className="label">CPF</label><input className="input opacity-70" value={f.cpf} readOnly /></div>
        <div><label className="label">CRECI</label><input className="input opacity-70" value={f.creci} readOnly /></div>
        <div><label className="label">WhatsApp</label><input className="input" inputMode="tel" value={f.phone} onChange={set("phone")} /></div>
        <div><label className="label">E-mail</label><input type="email" className="input" value={f.email} onChange={set("email")} /></div>
        <div><label className="label">Cidade</label><input className="input" value={f.city} onChange={set("city")} /></div>
        <div><label className="label">Imobiliária (se houver)</label><input className="input" value={f.agency} onChange={set("agency")} /></div>
        <div><label className="label">Instagram</label><input className="input" placeholder="@seuperfil" value={f.instagram} onChange={set("instagram")} /></div>
        <div className="md:col-span-2"><label className="label">Chave Pix (para reembolsos de eventos)</label><input className="input" value={f.pix} onChange={set("pix")} /></div>
        <div className="flex items-end justify-end gap-4">
          {saved && <span role="status" className="text-xs text-muted">Dados salvos.</span>}
          <button className="btn">Salvar</button>
        </div>
      </form>
    </section>
  );
}