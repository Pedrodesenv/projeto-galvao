"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { nf, type CatalogItem } from "@/lib/conexao";
import { ProductPhoto } from "@/components/product-photo";
import { usePortal } from "@/components/portal-state";

export function ProductDetail({ item }: { item: CatalogItem }) {
  const router = useRouter();
  const { haus, balance, pending, isFav, toggleFav, canAfford, need, variants, setVariant, ensureVariants } = usePortal();
  useEffect(() => { ensureVariants(item); }, [item, ensureVariants]);

  const can = canAfford(item);
  const fav = isFav(item.id);
  const short = need(item) - balance;

  const rules = [
    "Os pontos são debitados na confirmação e a Galvão Amorim entrega o item em até 60 dias.",
    "Se o item estiver indisponível no mercado, você recebe uma segunda opção de valor compatível.",
    "Não é possível complementar com dinheiro, e a diferença entre saldo e item não é reembolsada.",
    "Após receber, publique uma foto ou vídeo marcando @galvaoamorim em até 5 dias. A publicação libera novos resgates.",
  ];
  if (item.limited) {
    rules.unshift("Premiação com valor-limite: escolha datas, tarifas e categorias dentro do limite, taxas incluídas. A parte não usada não volta ao saldo.");
    rules.splice(1, 0, "Solicite com pelo menos 180 dias de antecedência da viagem. Alterações seguem as regras do fornecedor.");
  }
  if (balance < 1000) rules.push("Resgates liberados a partir de 1.000 pontos de saldo.");

  return (
    <>
      <Link href="/portal/catalogo" className="mb-5 inline-flex min-h-11 items-center text-[13px] font-semibold text-brand underline underline-offset-4">← Voltar para a Wishlist GA</Link>
      <section className="flex flex-wrap gap-8">
        <div className="relative grid min-h-[320px] flex-[1_1_380px] place-items-center overflow-hidden bg-surface-2 text-muted md:min-h-[420px]">
          <ProductPhoto item={item} iconClass="size-32 md:size-40" />
          <span className="absolute bottom-3.5 left-4 text-[11px] uppercase tracking-[0.12em] text-muted">Imagem ilustrativa</span>
        </div>

        <div className="flex flex-[1_1_380px] flex-col gap-5">
          <div>
            <div className="kicker">{item.brand}</div>
            <h1 className="mt-2 text-[28px] font-semibold leading-tight">{item.name}</h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{item.desc}</p>
            {item.url && (
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[13px] font-light text-muted underline underline-offset-4 hover:text-ink">Ver no site oficial ↗</a>
            )}
          </div>
          <div className="figure text-[40px] text-brand">{nf(item.points)} <span className="text-lg">pts</span></div>

          {item.variants?.map((g) => (
            <div key={g.label} role="group" aria-label={g.label}>
              <div className="mb-2.5 text-[13px] font-bold">{g.label}</div>
              <div className="flex flex-wrap gap-2">
                {g.options.map((o) => (
                  <button key={o} type="button" onClick={() => setVariant(g.label, o)} aria-pressed={variants[g.label] === o}
                    className={`chip min-h-11 ${variants[g.label] === o ? "chip-on" : ""}`}>{o}</button>
                ))}
              </div>
            </div>
          ))}

          <div className="card flex flex-col gap-1.5 px-5 py-4">
            <div className="flex justify-between text-sm"><span className="text-muted">Seu saldo</span><b>{nf(balance)} pts</b></div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">{!haus ? "Resgate" : can ? "Saldo após o resgate" : "Faltam para resgatar"}</span>
              <b>{!haus ? "liberado após a primeira venda" : can ? `${nf(balance - item.points)} pts` : `${nf(short)} pts`}</b>
            </div>
            {haus && !can && balance + pending >= need(item) && (
              <div className="mt-1.5 text-[13px] text-ink/75">Com os seus {nf(pending)} pts pendentes, este item fica ao seu alcance assim que a comissão for liberada.</div>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button type="button" disabled={!can} onClick={() => router.push(`/portal/catalogo/${item.id}/confirmar`)} className="btn min-w-[200px] flex-1 disabled:cursor-not-allowed">
              {!haus ? "Exclusivo para Parceiros Haus" : can ? "Resgatar este item" : `Faltam ${nf(short)} pts`}
            </button>
            <button type="button" onClick={() => toggleFav(item.id)} className="btn-ghost min-w-[160px] flex-1">
              {fav ? "Remover da wishlist" : "Adicionar à wishlist"}
            </button>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-line pt-5">
            <div className="kicker">Como funciona o resgate</div>
            {rules.map((r) => (
              <div key={r} className="flex gap-2.5 text-[13px] leading-relaxed text-ink/80">
                <span className="mt-2 size-[5px] shrink-0 rounded-full bg-brand" />
                <span>{r}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
