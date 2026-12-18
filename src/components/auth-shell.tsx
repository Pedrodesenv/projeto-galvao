/** Moldura das telas de acesso (login, esqueci minha senha, redefinir senha): painel da marca + formulário. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative flex flex-col justify-between bg-side px-8 py-10 text-side-ink lg:px-10 lg:py-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-28" />
        <div className="my-14 lg:my-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand">Programa de relacionamento · Ciclo 2026/2027</div>
          <h1 className="mt-4 font-display text-5xl font-light uppercase tracking-[0.16em] lg:text-6xl">Conexão GA</h1>
          <p className="mt-6 max-w-[46ch] text-[15px] font-light leading-relaxed text-side-ink/85">
            Conhecimento, relacionamento e experiências para quem apresenta e negocia os empreendimentos Galvão Amorim. Cada venda vira pontos para trocar na Wishlist GA.
          </p>
        </div>
        <nav className="hidden gap-8 text-[11px] font-medium uppercase tracking-[0.16em] text-side-ink/70 lg:flex">
          <span>Wishlist GA</span><span>Agenda de eventos</span><span>Books &amp; tabelas</span>
        </nav>
      </section>
      <section className="grid place-items-center bg-bg px-8 py-14 text-ink">{children}</section>
    </main>
  );
}

export const authField =
  "w-full border border-line bg-white px-3.5 py-3 text-sm font-light text-ink outline-none placeholder:text-muted/70 focus:border-brand";
export const authBtn =
  "w-full bg-ink py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-bg transition hover:opacity-90 disabled:opacity-60";
