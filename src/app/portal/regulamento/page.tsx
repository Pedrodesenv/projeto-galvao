import { RULES_VERSION, formatDate, getRules } from "@/lib/conexao";

export const metadata = { title: "Regulamento · Conexão GA" };

export default async function RegulamentoPage() {
  const rules = await getRules();

  return (
    <>
      <header className="mb-6 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="h-page mb-2">Regulamento</h1>
          <p className="max-w-[62ch] text-sm font-light text-muted">
            Os pontos principais do Conexão GA. A versão completa vale como referência oficial.
          </p>
        </div>
        <a href="/regulamento-conexao-ga.pdf" className="btn shrink-0 text-xs uppercase tracking-wider">
          Baixar regulamento (PDF)
        </a>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {rules.map((r) => (
          <section key={r.id} className="card p-6">
            <div className="kicker">{r.ref}</div>
            <h2 className="mb-2.5 mt-2 text-base font-medium">{r.title}</h2>
            <p className="text-[13px] font-light leading-relaxed text-muted">{r.body}</p>
          </section>
        ))}
      </div>

      <p className="mt-5 text-[11px] font-light text-muted">
        Regulamento aceito em {formatDate(RULES_VERSION.acceptedAt)} · versão {RULES_VERSION.version}
      </p>
    </>
  );
}