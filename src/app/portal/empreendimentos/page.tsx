import { MaterialButton } from "@/components/material-button";
import { formatDate, getDevelopments } from "@/lib/conexao";

export const metadata = { title: "Empreendimentos · Conexão GA" };

const STATUS_LABEL = {
  lancamento: "Lançamento",
  em_obras: "Em construção",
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

            <div className="flex flex-col gap-4 p-6 md:p-7">
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                {d.files.map((f) => (
                  <MaterialButton key={f.label} label={f.label} />
                ))}
              </div>
              <p className="text-[13px] text-muted">
                Tabela atualizada em {formatDate(d.priceSheetDate)} · Arquivos com marca d&apos;água personalizada (nome e CPF)
              </p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}