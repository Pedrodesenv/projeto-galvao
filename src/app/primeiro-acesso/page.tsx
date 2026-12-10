import { PrimeiroAcessoForm } from "./form";

export const metadata = { title: "Primeiro acesso · Conexão GA" };

export default function PrimeiroAcessoPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative flex flex-col justify-between bg-[#1a1410] px-8 py-10 text-white lg:px-10 lg:py-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Galvão Amorim Construtora" className="w-28" />
        <div className="my-14 lg:my-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#cf966a]">
            Programa de relacionamento · Ciclo 2026/2027
          </div>
          <h2 className="mt-4 text-5xl font-light uppercase tracking-[0.16em] lg:text-6xl">Conexão GA</h2>
          <p className="mt-6 max-w-[46ch] text-[15px] font-light leading-relaxed text-white/85">
            Conhecimento, relacionamento e experiências para quem apresenta e negocia os empreendimentos Galvão Amorim. Cada
            venda vira pontos para trocar na Wishlist GA.
          </p>
        </div>
        <div className="hidden lg:block" />
      </section>

      <section className="grid place-items-center bg-[#f4ece0] px-8 py-14 text-[#2b2118]">
        <PrimeiroAcessoForm />
      </section>
    </main>
  );
}