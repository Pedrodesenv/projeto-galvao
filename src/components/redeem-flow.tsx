"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDate, nf, type CatalogItem } from "@/lib/conexao";
import { usePortal } from "@/components/portal-state";

/** Passo 2 do resgate: resumo e aceite das regras. */
export function RedeemConfirm({ item }: { item: CatalogItem }) {
  const router = useRouter();
  const { balance, canAfford, variants, ensureVariants, redeem } = usePortal();
  const [ack1, setAck1] = useState(false);
  const [ack2, setAck2] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { ensureVariants(item); }, [item, ensureVariants]);

  const ok = canAfford(item);
  const variant = Object.entries(variants).map(([k, v]) => `${k}: ${v}`).join(" · ") || "Versão única";

  // Quem chega aqui sem saldo (link direto ou Parceiro GA) volta para o item.
  useEffect(() => { if (!ok && !busy) router.replace(`/portal/catalogo/${item.id}`); }, [ok, busy, item.id, router]);
  if (!ok && !busy) return null;

  const rows: [string, string, boolean?][] = [
    ["Variação", variant],
    ["Pontos do item", `${nf(item.points)} pts`],
    ["Saldo atual", `${nf(balance)} pts`],
    ["Saldo após o resgate", `${nf(balance - item.points)} pts`, true],
  ];

  return (
    <>
      <Link href={`/portal/catalogo/${item.id}`} className="mb-5 inline-flex min-h-11 items-center text-[13px] font-semibold text-brand underline underline-offset-4">← Voltar para o item</Link>
      <section className="card flex max-w-[720px] flex-col gap-5 p-6 md:p-8">
        <div>
          <div className="kicker">Confirmar resgate</div>
          <h1 className="mt-2 text-2xl font-semibold leading-snug">{item.brand} · {item.name}</h1>
        </div>
        <div className="flex flex-col border border-line">
          {rows.map(([k, v, hi], n) => (
            <div key={k} className={`flex justify-between gap-4 px-[18px] py-3.5 text-sm ${n > 0 ? "border-t border-line" : ""} ${hi ? "bg-bg" : ""}`}>
              <span className={hi ? "" : "text-muted"}>{k}</span><b className="text-right">{v}</b>
            </div>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-ink/80">
          A entrega é feita ao próprio participante, no endereço ou local combinado com a Galvão Amorim. Nossa equipe fala com você pelo WhatsApp para alinhar os detalhes. Prazo: até 60 dias após a confirmação.
        </p>
        <label htmlFor="ack1" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input id="ack1" type="checkbox" checked={ack1} onChange={(e) => setAck1(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--c-ink)]" />
          <span>Li as regras de resgate: os pontos serão debitados agora, não há complemento nem troco em dinheiro e, se o item estiver indisponível, receberei uma segunda opção de valor compatível.</span>
        </label>
        <label htmlFor="ack2" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input id="ack2" type="checkbox" checked={ack2} onChange={(e) => setAck2(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--c-ink)]" />
          <span>Após receber, vou publicar uma foto ou vídeo marcando @galvaoamorim e mencionando o Conexão GA em até 5 dias.</span>
        </label>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" disabled={!(ack1 && ack2) || busy} className="btn disabled:cursor-not-allowed"
            onClick={() => { setBusy(true); redeem(item); router.push("/portal/catalogo/sucesso"); }}>
            Confirmar resgate
          </button>
          <Link href={`/portal/catalogo/${item.id}`} className="btn-ghost">Cancelar</Link>
        </div>
      </section>
    </>
  );
}

/** Passo 3: confirmação do pedido. */
export function RedeemSuccess() {
  const router = useRouter();
  const { lastOrder, balance } = usePortal();
  useEffect(() => { if (!lastOrder) router.replace("/portal/resgates"); }, [lastOrder, router]);
  if (!lastOrder) return null;

  return (
    <section className="card flex max-w-[720px] flex-col items-start gap-[18px] px-6 py-10 md:px-10 md:py-12">
      <div className="grid size-14 place-items-center rounded-full border border-brand text-brand">
        <svg viewBox="0 0 24 24" className="size-[26px]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </div>
      <h1 className="h-page text-[30px]">Resgate solicitado</h1>
      <p className="text-[15px] leading-relaxed text-ink/80">
        Pedido <b>{lastOrder.code}</b> · {lastOrder.brand} · {lastOrder.name}. Debitamos {nf(lastOrder.points)} pts e seu novo saldo é de <b>{nf(balance)} pts</b>.
        A entrega acontece até {lastOrder.due ? formatDate(lastOrder.due) : "60 dias"}.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Link href="/portal/resgates" className="btn">Acompanhar pedido</Link>
        <Link href="/portal/catalogo" className="btn-ghost">Voltar à Wishlist GA</Link>
      </div>
    </section>
  );
}
