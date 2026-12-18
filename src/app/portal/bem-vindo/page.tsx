import Link from "next/link";

export const metadata = { title: "Bem-vindo à Haus · Conexão GA" };

const PERKS = [
  "Resgates liberados na Wishlist GA",
  "Eventos exclusivos na agenda",
  "Sua colocação no ranking",
  "Atendimento do gestor comercial GA",
];

/**
 * Exibida uma vez, quando o corretor vira Parceiro Haus.
 * DEMONSTRAÇÃO: aberta pelo botão "Simular primeira venda". Na integração, o admin promove o corretor
 * e o portal mostra esta tela no primeiro acesso seguinte.
 */
export default function BemVindoHausPage() {
  return (
    <section className="bg-side p-8 text-side-ink md:p-10">
      <div className="grid size-14 place-items-center rounded-full border border-brand text-brand">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.3}><path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /></svg>
      </div>
      <div className="mt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-side-muted">Nova categoria · Parceiro Haus</div>
      <h1 className="mt-3 text-[40px] font-display font-light uppercase leading-tight tracking-[0.16em]">Bem-vindo à Haus.</h1>
      <p className="mt-4 max-w-[58ch] text-[15px] font-light leading-relaxed text-side-ink/90">
        Sua venda no The Haus Formosa foi efetivada e você agora é Parceiro Haus. Os pontos já aparecem como pendentes
        no seu extrato e entram no saldo junto com a liberação da comissão.
      </p>
      <ul className="mt-6 grid max-w-2xl gap-x-6 gap-y-3 border-y border-side-line py-5 text-[13px] font-light sm:grid-cols-3">
        {PERKS.map((p) => (
          <li key={p} className="flex gap-2">
            <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-side-muted" fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden><path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /></svg>
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/portal" className="bg-side-ink px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-side transition hover:opacity-90">Ir para o início</Link>
        <Link href="/portal/extrato" className="border border-side-ink px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] transition hover:bg-side-hover">Ver pontos pendentes</Link>
      </div>
    </section>
  );
}