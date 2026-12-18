"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePortal } from "@/components/portal-state";

type Slide = {
  eyebrow: string; title: string; body: string; cta?: string; href?: string;
  metaLabel?: string; meta?: string; aside?: "ciclo" | "simulacao";
};

const BG = ["#121211", "#1c1917", "#151514", "#201a17", "#171615"];
const AUTOPLAY_MS = 5000;

/** Destaques do topo do Início. Na integração, vêm dos comunicados e empreendimentos cadastrados no painel. */
export function HomeCarousel() {
  const { haus, firstName } = usePortal();
  const slides: Slide[] = [
    haus
      ? { eyebrow: "Ciclo 2026/2027", title: `Olá, ${firstName}.`, aside: "ciclo",
          body: "Cada venda aproxima você do que deseja. Acompanhe seus pontos, escolha seu próximo prêmio e garanta sua vaga nos próximos encontros." }
      : { eyebrow: "Parceiro GA · Ciclo 2026/2027", title: `Olá, ${firstName}.`, aside: "simulacao",
          body: "Boas-vindas ao Conexão GA. Explore books e tabelas, monte sua wishlist e participe dos eventos livres. Sua primeira venda Galvão Amorim abre as portas da Haus." },
    { eyebrow: "Lançamento", title: "Haus Artefacto", cta: "Ver materiais", href: "/portal/empreendimentos",
      body: "Book, tabela e plantas do novo lançamento no Jardim Oceania já estão disponíveis para você apresentar aos seus clientes.",
      metaLabel: "Localização", meta: "Av. Gov. Argemiro de Figueiredo, 750 · Jardim Oceania" },
    { eyebrow: "Agenda · Evento livre", title: "Treinamento de produto", cta: "Ver evento", href: "/portal/agenda/e-002",
      body: "Conceito, plantas e argumentos de venda do Haus Artefacto, com a equipe de arquitetura do projeto. Vagas limitadas.",
      metaLabel: "Quando", meta: "Quinta-feira, 6 de maio · 19h" },
    { eyebrow: "Wishlist GA", title: "Uma curadoria para quem vende", cta: "Explorar a Wishlist", href: "/portal/catalogo",
      body: "Rolex, Hermès, Apple, Rimowa e experiências exclusivas. Favorite os itens desejados e acompanhe quanto falta para cada um.",
      metaLabel: "Catálogo", meta: "30 itens · 9 marcas e experiências" },
    { eyebrow: "Materiais comerciais", title: "Tabelas de abril disponíveis", cta: "Baixar tabelas", href: "/portal/empreendimentos",
      body: "Versões atualizadas de Haus Artefacto, One Haus e The Haus Formosa, prontas para baixar.",
      metaLabel: "Atualização", meta: "01/04/2027" },
  ];

  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (n: number) => setI(((n % slides.length) + slides.length) % slides.length);

  // Um temporizador por slide: ao navegar manualmente ele reinicia sozinho.
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % 5), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [i, paused]);

  const s = slides[i];
  return (
    <section aria-roledescription="carrossel" aria-label="Destaques do Conexão GA" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      className="relative mb-6 overflow-hidden bg-side text-side-ink">
      <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} de ${slides.length}: ${s.title}`}
        className="ga-fade flex min-h-[340px] flex-wrap items-end justify-between gap-8 px-6 pb-[84px] pt-8 md:min-h-[300px] md:px-10 md:pt-10"
        style={{ background: BG[i] }}>
        <div className="max-w-[600px]">
          <div className="kicker text-brand">{s.eyebrow}</div>
          <h2 className="mt-3.5 text-[30px] font-display font-light uppercase leading-[1.1] tracking-[0.14em] md:text-[40px]">{s.title}</h2>
          <p className="mt-3.5 text-base leading-relaxed text-side-ink/85">{s.body}</p>
          {s.cta && s.href && (
            <Link href={s.href} className="mt-[22px] inline-flex min-h-11 items-center justify-center bg-side-ink px-[22px] text-xs font-bold uppercase tracking-[0.1em] text-side">{s.cta}</Link>
          )}
        </div>
        {s.aside === "ciclo" && (
          <div className="max-w-[380px] flex-[1_1_280px]">
            <div className="flex justify-between text-xs text-side-muted"><span>16/12/2026</span><span>31/12/2027</span></div>
            <div className="mt-2 h-0.5 bg-side-line"><div className="h-0.5 w-[32%] bg-brand" /></div>
            <div className="mt-2.5 text-xs text-side-muted">Resgates do saldo até 31/03/2028</div>
          </div>
        )}
        {s.aside === "simulacao" && (
          <div className="max-w-[380px] flex-[1_1_280px] border border-side-line p-[22px]">
            <div className="kicker text-brand">Simulação</div>
            <div className="mt-2 text-[15px] leading-relaxed text-side-ink/85">Uma venda de R$ 2.000.000 gera <b className="text-side-ink">4.000 pontos</b>, o suficiente para resgatar uma caneta Montblanc Meisterstück.</div>
          </div>
        )}
        {s.meta && (
          <div className="flex-[0_1_300px] border-t border-brand pt-3.5">
            <div className="kicker text-side-muted">{s.metaLabel}</div>
            <div className="mt-1.5 text-[15px] leading-snug text-side-ink/90">{s.meta}</div>
          </div>
        )}
      </div>

      <div className="absolute inset-x-6 bottom-[18px] flex items-center justify-between gap-4 md:inset-x-10">
        <div className="flex gap-0.5">
          {slides.map((x, n) => (
            <button key={x.title} type="button" aria-label={`Ir para o destaque ${n + 1}: ${x.title}`} aria-current={n === i} onClick={() => go(n)} className="flex h-8 w-7 items-center justify-center">
              <span className={`block h-1.5 rounded-full transition-all ${n === i ? "w-[22px] bg-brand" : "w-1.5 bg-side-muted/70"}`} />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {([["Destaque anterior", -1, "M15 6l-6 6 6 6"], ["Próximo destaque", 1, "M9 6l6 6-6 6"]] as const).map(([label, d, path]) => (
            <button key={label} type="button" aria-label={label} onClick={() => go(i + d)} className="grid size-11 place-items-center rounded-full border border-side-line transition hover:bg-side-hover">
              <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d={path} /></svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
