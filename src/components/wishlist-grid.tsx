"use client";

import { useEffect, useMemo, useState } from "react";
import { CAT_LABEL, catalogImage, nf, type CatCategory, type CatalogItem } from "@/lib/conexao";
import type { Tier } from "@/lib/tier-shared";

const CAT_ICON: Record<CatCategory, React.ReactNode> = {
  beleza: <><rect x="7" y="9" width="10" height="12" rx="1.5" /><path d="M10 9V6h4v3M9 4h6M7 15h10" /></>,
  casa: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="5" /><path d="M10 11.5c.8 1 3.2 1 4 0" /></>,
  viagem: <><path d="M12 3c.8 0 1.3.7 1.3 1.6V9l7 4v2l-7-2v4.5l2.2 1.6V21L12 20l-3.5 1v-1.9l2.2-1.6V13l-7 2v-2l7-4V4.6C10.7 3.7 11.2 3 12 3z" /></>,
  tecnologia: <><rect x="5" y="5" width="14" height="10" rx="1" /><path d="M3 18h18" /></>,
  relogios: <><circle cx="12" cy="12" r="5" /><path d="M9 7V3h6v4M9 17v4h6v-4M12 10v2.2l1.5 1" /></>,
  bolsas: <><path d="M5 9h14l-1 11H6z" /><path d="M9 9a3 3 0 0 1 6 0" /></>,
  acessorios: <><path d="M3 16c4 0 7-3 9-7l3 3c1.5 1.5 3.5 2 6 2v3H3z" /></>,
  escrita: <><path d="M15 4l5 5L9 20H4v-5z" /><path d="M13 6l5 5" /></>,
};

export function WishlistGrid({ items, balance, tier }: { items: CatalogItem[]; balance: number; tier: Tier }) {
  const [tab, setTab] = useState<"catalogo" | "wish">("catalogo");
  const [cat, setCat] = useState<CatCategory | "todos">("todos");
  const [fit, setFit] = useState(false);
  const [low, setLow] = useState(false);
  const [wish, setWish] = useState<string[]>(["rimowa-classic", "macbook-air"]);
  const ga = tier === "ga";
  // Fotos: só tentamos carregar depois de abrir a página, para detectar com segurança as que ainda não existem.
  const [mounted, setMounted] = useState(false);
  const [noPhoto, setNoPhoto] = useState<string[]>([]);
  useEffect(() => setMounted(true), []);

  const cats = Object.keys(CAT_LABEL) as CatCategory[];
  const shown = useMemo(() => {
    let l = items;
    if (tab === "wish") l = l.filter((i) => wish.includes(i.id));
    if (cat !== "todos") l = l.filter((i) => i.category === cat);
    if (fit) l = l.filter((i) => i.points <= balance);
    return [...l].sort((a, b) => (low ? a.points - b.points : 0));
  }, [items, tab, cat, fit, low, wish, balance]);

  const toggle = (id: string) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  return (
    <>
      <header className="mb-6">
        <h1 className="h-page mb-3">Wishlist GA</h1>
        <p className="max-w-[62ch] text-sm font-light leading-relaxed text-muted">
          Curadoria de marcas e experiências exclusivas. Favorite os itens desejados e resgate com seus pontos.
        </p>
      </header>

      {ga && (
        <div className="card mb-6 flex items-start gap-3 px-5 py-4 text-[13px] font-light">
          <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden>
            <path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" />
          </svg>
          <p>
            Monte sua wishlist à vontade. Os resgates são exclusivos para <b className="font-semibold">Parceiros Haus</b>, e a sua
            primeira venda Galvão Amorim já começa a pontuar.
          </p>
        </div>
      )}

      <div className="mb-5 flex gap-7 border-b border-line">
        {([["catalogo", `Catálogo · ${items.length} itens`], ["wish", `Minha wishlist · ${wish.length}`]] as const).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`-mb-px border-b-2 pb-3 text-sm ${tab === k ? "border-ink font-medium" : "border-transparent font-light text-muted hover:text-ink"}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setCat("todos")} className={`chip ${cat === "todos" ? "chip-on" : ""}`}>Todos · {items.length}</button>
        {cats.map((k) => (
          <button key={k} type="button" onClick={() => setCat(k)} className={`chip ${cat === k ? "chip-on" : ""}`}>
            {CAT_LABEL[k]} · {items.filter((i) => i.category === k).length}
          </button>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {!ga && <button type="button" onClick={() => setFit(!fit)} className={`chip ${fit ? "chip-on" : ""}`}>Cabe no meu saldo</button>}
        <button type="button" onClick={() => setLow(!low)} className={`chip ${low ? "chip-on" : ""}`}>Menor pontuação primeiro</button>
      </div>

      <p className="mb-4 text-xs font-light text-muted">{shown.length} itens</p>

      {shown.length === 0 && (
        <div className="card p-10 text-center text-sm font-light text-muted">Nenhum item aqui ainda. Toque no coração para guardar.</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((i) => {
          const ok = i.points <= balance;
          const liked = wish.includes(i.id);
          return (
            <article key={i.id} className="card flex flex-col">
              <div className="relative grid aspect-square w-full place-items-center overflow-hidden bg-tile text-ink/70">
                {mounted && !noPhoto.includes(i.id) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={catalogImage(i.id)}
                    alt={`${i.brand} · ${i.name}`}
                    loading="lazy"
                    onError={() => setNoPhoto((l) => [...l, i.id])}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {CAT_ICON[i.category]}
                  </svg>
                )}
                <button type="button" onClick={() => toggle(i.id)} aria-pressed={liked} aria-label={liked ? "Tirar da wishlist" : "Guardar na wishlist"}
                  className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-surface shadow-sm">
                  <svg viewBox="0 0 24 24" className={`size-4 ${liked ? "text-brand" : ""}`} fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.4}>
                    <path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z" />
                  </svg>
                </button>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="kicker">{i.brand}</div>
                <h2 className="mt-1.5 text-sm">{i.name}</h2>
                {i.url && (
                  <a href={i.url} target="_blank" rel="noopener noreferrer" className="mt-2 self-start text-[11px] font-light text-muted underline underline-offset-4 hover:text-ink">
                    Ver no site oficial ↗
                  </a>
                )}
                {i.limited && (
                  <span className="mt-2 self-start border border-brand px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-brand">
                    Valor-limite
                  </span>
                )}
                <div className="mt-auto flex items-baseline justify-between gap-2 pt-5">
                  <div><span className="text-lg font-medium">{nf(i.points)}</span> <span className="text-xs text-muted">pts</span></div>
                  {ga ? (
                    <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/70">Parceiro Haus</span>
                  ) : (
                    <span className={`text-xs font-light ${ok ? "text-muted" : "text-brand"}`}>
                      {ok ? "Disponível" : `Faltam ${nf(i.points - balance)} pts`}
                    </span>
                  )}
                </div>
                {!ga && ok && <button type="button" className="btn mt-4 w-full">Resgatar</button>}
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-8 text-[11px] font-light text-muted">
        Imagens e descrições ilustrativas: cor, modelo e versão podem variar conforme a disponibilidade no mercado. Os pontos
        não têm valor monetário e não podem ser convertidos em dinheiro.
      </p>
    </>
  );
}