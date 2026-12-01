import { getDevelopments } from "@/lib/conexao";

export const metadata = { title: "Empreendimentos · Conexão GA" };

const STATUS_LABEL = {
  lancamento: "Lançamento",
  em_obras: "Em obras",
  entregue: "Entregue",
} as const;

export default async function EmpreendimentosPage() {
  const developments = await getDevelopments();

  return (
    <>
      <header className="mb-6">
        <h1 className="h-page mb-2">Empreendimentos</h1>
        <p className="max-w-[62ch] text-sm font-light text-muted">
          Books, tabelas e materiais de divulgação sempre na versão vigente. Use os materiais
          respeitando as orientações de uso da marca Galvão Amorim.
        </p>
      </header>

      <div className="space-y-4">
        {developments.map((d) => (
          <article key={d.id} className="card grid overflow-hidden md:grid-cols-[0.44fr_0.56fr]">
            <div className="relative flex min-h-[188px] flex-col justify-between bg-side p-6 text-side-ink">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: "linear-gradient(140deg, rgba(196,154,116,0.18), transparent 58%)" }}
              />
              <span className="relative self-start rounded border border-side-line px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em]">
                {STATUS_LABEL[d.status]}
              </span>
              <div className="relative">
                <h2 className="text-2xl font-light uppercase leading-tight tracking-[0.14em]">{d.name}</h2>
                <p className="mt-2 text-[11px] font-light text-side-muted">
                  {d.address} · {d.district}
                </p>
              </div>
            </div>

            <div className="p-6">
              <div className="grid gap-2.5 sm:grid-cols-3">
                {d.files.map((f, i) => (
                  <a
                    key={f.label}
                    href={f.href}
                    className={`btn-ghost justify-center text-center text-[11px] uppercase tracking-wider ${
                      i === d.files.length - 1 ? "sm:col-span-3 sm:max-w-56" : ""
                    }`}
                  >
                    {f.label}
                  </a>
                ))}
              </div>
              <p className="mt-4 text-[11px] font-light text-muted">
                Tabela vigente: {d.priceSheet}
              </p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}