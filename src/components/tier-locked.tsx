import Link from "next/link";

/** Cartão exibido ao Parceiro GA nas telas que só o Parceiro Haus usa. */
export function TierLocked({ title, body }: { title: string; body: string }) {
  return (
    <section className="card max-w-2xl p-8 md:p-10">
      <div className="kicker">Parceiro GA</div>
      <h1 className="mt-4 text-[28px] font-display font-light uppercase leading-snug tracking-[0.14em]">{title}</h1>
      <p className="mt-4 text-sm font-light leading-relaxed text-muted">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/portal/empreendimentos" className="btn">Ver empreendimentos</Link>
        <Link href="/portal/catalogo" className="btn-ghost">Explorar a Wishlist GA</Link>
      </div>
    </section>
  );
}