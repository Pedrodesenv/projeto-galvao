"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CAT_LABEL, nf, type CatCategory, type CatalogItem } from "@/lib/conexao";
import { ProductPhoto } from "@/components/product-photo";
import { usePortal } from "@/components/portal-state";

function Heart({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-[18px] ${on ? "text-brand" : "text-ink"}`} fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z" />
    </svg>
  );
}

export function WishlistGrid({ items }: { items: CatalogItem[] }) {
  const { haus, balance, pending, isFav, toggleFav, favs, need, canAfford } = usePortal();
  const [tab, setTab] = useState<"catalogo" | "minha">("catalogo");
  const [cat, setCat] = useState<CatCategory | "todos">("todos");
  const [fit, setFit] = useState(false);
  const [asc, setAsc] = useState(true);

  const cats = Object.keys(CAT_LABEL) as CatCategory[];
  const shown = useMemo(() => {
    let l = items;
    if (cat !== "todos") l = l.filter((i) => i.category === cat);
    if (fit) l = l.filter((i) => canAfford(i));
    return [...l].sort((a, b) => (asc ? a.points - b.points : b.points - a.points));
  }, [items, cat, fit, asc, canAfford]);

  const mine = useMemo(
    () => items.filter((i) => favs.includes(i.id)).sort((a, b) => need(a) - need(b)),
    [items, favs, need],
  );

  return (
    <>
      <header className="mb-6 max-w-[62ch]">
        <h1 className="h-page mb-2.5">Wishlist GA</h1>
        <p className="text-[15px] font-light leading-relaxed text-muted">
          Curadoria de marcas e experiências exclusivas. Favorite os itens desejados e resgate com seus pontos.
        </p>
      </header>

      {!haus && (
        <div className="card mb-5 flex items-center gap-3.5 bg-surface-2/40 px-5 py-4 text-sm leading-relaxed">
          <svg viewBox="0 0 24 24" className="size-[18px] shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden><path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /></svg>
          <div>
            Monte sua wishlist à vontade. Os resgates são exclusivos para <b className="font-semibold">Parceiros Haus</b>, e a sua primeira
            venda Galvão Amorim já começa a pontuar.
          </div>
        </div>
      )}

      <div role="tablist" aria-label="Wishlist" className="mb-5 flex gap-7 overflow-x-auto border-b border-line">
        {([["catalogo", `Catálogo · ${items.length} itens`], ["minha", `Minha wishlist · ${favs.length}`]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)}
            className={`-mb-px min-h-11 shrink-0 border-b-2 px-0.5 text-sm ${tab === k ? "border-ink font-bold text-ink" : "border-transparent font-medium text-muted"}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === "catalogo" && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
            <div role="group" aria-label="Categorias" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              <button type="button" onClick={() => setCat("todos")} className={`chip shrink-0 ${cat === "todos" ? "chip-on" : ""}`}>Todos <span className="opacity-70">· {items.length}</span></button>
              {cats.map((k) => (
                <button key={k} type="button" onClick={() => setCat(k)} className={`chip shrink-0 ${cat === k ? "chip-on" : ""}`}>
                  {CAT_LABEL[k]} <span className="opacity-70">· {items.filter((i) => i.category === k).length}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setFit(!fit)} aria-pressed={fit} className={`chip ${fit ? "chip-on" : ""}`}>Cabe no meu saldo</button>
              <button type="button" onClick={() => setAsc(!asc)} className="chip">{asc ? "Menor pontuação primeiro" : "Maior pontuação primeiro"}</button>
            </div>
          </div>

          <p className="mb-4 text-[13px] text-muted">{shown.length} {shown.length === 1 ? "item" : "itens"}{fit ? " cabem no seu saldo" : ""}</p>

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] md:gap-4">
            {shown.map((i) => {
              const ok = canAfford(i);
              const fav = isFav(i.id);
              return (
                <div key={i.id} className="card relative flex flex-col transition hover:border-brand">
                  <Link href={`/portal/catalogo/${i.id}`} className="flex h-full flex-col text-left">
                    <div className="grid h-32 place-items-center overflow-hidden bg-surface-2 text-muted md:h-[190px]">
                      <ProductPhoto item={i} iconClass="size-14 md:size-[72px]" />
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3.5 pt-3 md:px-[18px] md:pb-5 md:pt-[18px]">
                      <div className="kicker">{i.brand}</div>
                      <div className="text-[15px] font-semibold leading-snug">{i.name}</div>
                      {i.limited && (
                        <div className="self-start border border-brand px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-brand">Valor-limite</div>
                      )}
                      <div className="mt-auto flex flex-wrap items-baseline justify-between gap-2 pt-2.5">
                        <div className="text-[17px] font-bold">{nf(i.points)} <span className="text-xs font-semibold">pts</span></div>
                        <div className={!haus ? "text-[11px] font-bold uppercase tracking-[0.06em] text-muted" : ok ? "text-xs font-bold text-brand" : "text-xs text-muted"}>
                          {!haus ? "Parceiro Haus" : ok ? "Disponível" : `Faltam ${nf(need(i) - balance)}`}
                        </div>
                      </div>
                    </div>
                  </Link>
                  <button type="button" onClick={() => toggleFav(i.id)} aria-pressed={fav}
                    aria-label={fav ? "Remover da wishlist" : "Adicionar à wishlist"}
                    className="absolute right-3 top-3 grid size-11 place-items-center rounded-full border border-line bg-surface">
                    <Heart on={fav} />
                  </button>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Imagens e descrições ilustrativas: cor, modelo e versão podem variar conforme a disponibilidade no mercado. Os pontos não têm valor monetário e não podem ser convertidos em dinheiro.
          </p>
        </>
      )}

      {tab === "minha" && (
        <>
          <section className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {([
              ["Itens na wishlist", String(mine.length), false],
              ["Prontos para resgate", String(mine.filter((i) => canAfford(i)).length), true],
              ["Seu saldo", nf(balance), false],
              ["Soma da wishlist", nf(mine.reduce((a, i) => a + i.points, 0)), false],
            ] as const).map(([l, v, brand]) => (
              <div key={l} className="card px-5 py-5">
                <div className="kicker">{l}</div>
                <div className={`figure mt-2 text-[32px] leading-none ${brand ? "text-brand" : ""}`}>{v}</div>
              </div>
            ))}
          </section>

          {mine.length === 0 ? (
            <section className="card flex flex-col items-center gap-3.5 p-10 text-center">
              <h2 className="text-xl font-semibold">Sua wishlist está vazia</h2>
              <p className="max-w-[46ch] text-[15px] leading-relaxed text-muted">Toque no coração dos itens do catálogo para montar sua lista e acompanhar quanto falta para cada um.</p>
              <button type="button" onClick={() => setTab("catalogo")} className="btn">Explorar o catálogo</button>
            </section>
          ) : (
            <section className="card">
              {mine.map((i, n) => {
                const pct = Math.min(100, Math.round((balance / need(i)) * 100));
                const can = canAfford(i);
                const reach = haus && balance + pending >= need(i);
                return (
                  <div key={i.id} className={`flex flex-wrap items-center gap-4 px-5 py-5 ${n > 0 ? "border-t border-line" : ""}`}>
                    <div className="grid size-[84px] shrink-0 place-items-center overflow-hidden bg-surface-2 text-muted"><ProductPhoto item={i} iconClass="size-11" /></div>
                    <div className="min-w-0 flex-[1_1_280px]">
                      <div className="kicker">{i.brand}</div>
                      <div className="mt-0.5 text-base font-semibold">{i.name}</div>
                      <div className="mt-3 h-1 max-w-[420px] rounded bg-surface-2"><div className="h-1 rounded bg-brand" style={{ width: `${pct}%` }} /></div>
                      <div className="mt-2 text-[13px] text-ink/75">
                        {!haus ? "Resgate liberado quando você se tornar Parceiro Haus"
                          : can ? "Pronto para resgate"
                          : `Faltam ${nf(need(i) - balance)} pts${reach ? " · seus pontos pendentes cobrem a diferença" : ""}`}
                      </div>
                    </div>
                    <div className="min-w-[110px] text-right"><div className="text-lg font-bold">{nf(i.points)}</div><div className="text-xs text-muted">pontos</div></div>
                    <div className="flex gap-2">
                      <Link href={`/portal/catalogo/${i.id}`} className="btn">{can ? "Resgatar" : "Ver item"}</Link>
                      <button type="button" onClick={() => toggleFav(i.id)} aria-label="Remover da wishlist" className="grid size-11 place-items-center rounded-full border border-line bg-surface">
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          )}
          <p className="mt-4 text-[13px] leading-relaxed text-muted">Itens em ordem de proximidade do resgate. Os pontos pendentes entram no saldo junto com a liberação da comissão.</p>
        </>
      )}
    </>
  );
}
