"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = { kicker: string; title: string; body: string; cta: string; href: string; asideLabel: string; aside: string };

/** Destaques do topo do Início. Na integração, virão dos comunicados/empreendimentos cadastrados no admin. */
const SLIDES: Slide[] = [
  {
    kicker: "Agenda", title: "Treinamento Haus Artefacto",
    body: "Conceito, plantas e argumentos de venda com a equipe de arquitetura do projeto. Vagas limitadas.",
    cta: "Ver evento", href: "/portal/agenda/e-002", asideLabel: "Data", aside: "06/05 · 19h · Jardim Oceania",
  },
  {
    kicker: "Lançamento", title: "Haus Artefacto",
    body: "Book, tabela e plantas do novo lançamento no Jardim Oceania já estão disponíveis para você apresentar aos seus clientes.",
    cta: "Ver materiais", href: "/portal/empreendimentos", asideLabel: "Localização", aside: "Av. Gov. Argemiro de Figueiredo, 750 · Jardim Oceania",
  },
  {
    kicker: "Em construção", title: "One Haus",
    body: "Acompanhe a evolução da obra e use os materiais atualizados nas suas apresentações.",
    cta: "Ver materiais", href: "/portal/empreendimentos", asideLabel: "Localização", aside: "R. Clementina Lindoso · Altiplano Cabo Branco",
  },
  {
    kicker: "Em construção", title: "The Haus Formosa",
    body: "Materiais de divulgação e tabela vigente para as suas negociações em Cabedelo.",
    cta: "Ver materiais", href: "/portal/empreendimentos", asideLabel: "Localização", aside: "Av. José Américo de Almeida Filho · Praia Formosa",
  },
  {
    kicker: "Materiais comerciais", title: "Tabelas de abril disponíveis",
    body: "Versões atualizadas de Haus Artefacto, One Haus e The Haus Formosa, prontas para baixar.",
    cta: "Baixar tabelas", href: "/portal/empreendimentos", asideLabel: "Atualização", aside: "01/04/2027",
  },
];

export function HomeCarousel() {
  const [i, setI] = useState(1);
  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 8000);
    return () => clearInterval(t);
  }, [i]);

  const s = SLIDES[i];
  return (
    <section aria-roledescription="carrossel" aria-label="Destaques" className="mb-6 bg-side p-7 text-side-ink md:p-9">
      <div className="grid gap-8 md:grid-cols-[1.5fr_1fr] md:items-end">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-side-muted">{s.kicker}</div>
          <h2 className="mt-3 text-[34px] font-light uppercase leading-tight tracking-[0.16em] md:text-[40px]">{s.title}</h2>
          <p className="mt-4 max-w-[54ch] text-[15px] font-light leading-relaxed text-side-ink/90">{s.body}</p>
          <Link href={s.href} className="mt-6 inline-flex bg-side-ink px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-side transition hover:opacity-90">
            {s.cta}
          </Link>
        </div>
        <div className="border-t border-side-line pt-4">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-side-muted">{s.asideLabel}</div>
          <div className="mt-1.5 text-sm font-light">{s.aside}</div>
        </div>
      </div>

      <div className="mt-8 flex items-center">
        <div className="flex items-center gap-3">
          {SLIDES.map((sl, n) => (
            <button
              key={sl.title}
              type="button"
              onClick={() => go(n)}
              aria-label={`Destaque ${n + 1}: ${sl.title}`}
              aria-current={n === i}
              className={`h-1 rounded-full transition-all ${n === i ? "w-5 bg-brand" : "w-1 bg-side-muted/60"}`}
            />
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          {[["Anterior", -1, "M15 18l-6-6 6-6"], ["Próximo", 1, "M9 6l6 6-6 6"]].map(([label, d, path]) => (
            <button
              key={label as string}
              type="button"
              onClick={() => go(i + (d as number))}
              aria-label={label as string}
              className="grid size-10 place-items-center rounded-full border border-side-line transition hover:bg-side-hover"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5}><path d={path as string} /></svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}