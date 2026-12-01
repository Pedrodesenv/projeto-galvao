"use client";

import { useMemo, useState } from "react";
import { CAT_LABEL, nf, type CatCategory, type CatalogItem } from "@/lib/conexao";

export function WishlistGrid({ items, balance }: { items: CatalogItem[]; balance: number }) {
  const [tab, setTab] = useState<"catalogo" | "wish">("catalogo");
  const [cat, setCat] = useState<CatCategory | "todos">("todos");
  const [fit, setFit] = useState(false);
  const [low, setLow] = useState(false);
  const [wish, setWish] = useState<string[]>(["macbook-air", "mb-esfero"]);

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
        <div className="kicker">Wishlist GA</div>
        <h1 className="h-page mt-1 mb-2 text-3xl uppercase tracking-[0.18em]">Wishlist GA</h1>
        <p className="max-w-[62ch] text-sm font-light text-muted">
          Curadoria de marcas e experiências para trocar pelos seus pontos. Marque o coração para acompanhar
          quanto falta para cada item.
        </p>
      </header>

      <div className="mb-5 flex gap-7 border-b border-line">
        {([["catalogo", `Catálogo · ${items.length} itens`], ["wish", `Minha wishlist · ${wish.length}`]] as const).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`-mb-px border-b pb-3 text-sm ${tab === k ? "border-ink font-medium" : "border-transparent font-light text-muted"}`}>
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
        <button type="button" onClick={() => setFit(!fit)} className={`chip ${fit ? "chip-on" : ""}`}>Cabe no meu saldo</button>
        <button type="button" onClick={() => setLow(!low)} className={`chip ${low ? "chip-on" : ""}`}>Menor pontuação primeiro</button>
      </div>

      <p className="mb-4 text-xs font-light text-muted">{shown.length} itens</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((i) => {
          const ok = i.points <= balance;
          const liked = wish.includes(i.id);
          return (
            <article key={i.id} className="card overflow-hidden">
              <div className="relative grid h-40 place-items-center bg-tile text-muted">
                <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth={0.9}>
                  <rect x="6" y="9" width="12" height="11" rx="2" /><path d="M9 9V6h6v3M9 14h6" />
                </svg>
                <button type="button" onClick={() => toggle(i.id)} aria-label="Wishlist"
                  className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-surface">
                  <svg viewBox="0 0 24 24" className={`size-4 ${liked ? "text-brand" : ""}`} fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5}>
                    <path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z" />
                  </svg>
                </button>
              </div>
              <div className="p-5">
                <div className="kicker">{i.brand}</div>
                <h2 className="mt-1.5 min-h-10 text-sm font-medium">{i.name}</h2>
                <div className="mt-4 flex items-baseline justify-between">
                  <div><span className="text-lg font-medium">{nf(i.points)}</span> <span className="text-xs text-muted">pts</span></div>
                  <span className={`text-xs font-light ${ok ? "text-muted" : "text-brand"}`}>
                    {ok ? "Disponível" : `Faltam ${nf(i.points - balance)} pts`}
                  </span>
                </div>
                {i.limited && <p className="mt-2 text-[10px] uppercase tracking-wider text-muted">1 por corretor no ciclo</p>}
                {ok && <button type="button" className="btn mt-4 w-full justify-center text-xs uppercase tracking-wider">Resgatar</button>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}