import { PageHeader } from "@/components/ui";

export function AdminHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return <PageHeader title={title} subtitle={subtitle} />;
}

/** Bloco no padrão do dashboard: cartão com título em maiúsculas. */
export function Section({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card p-5 ${className}`}>
      <h2 className="mb-4 text-sm font-bold uppercase tracking-wider">{title}</h2>
      {children}
    </section>
  );
}

export function DemoNote() {
  return (
    <p className="mb-4 mt-6 rounded-lg border border-line px-4 py-2.5 text-xs text-muted">
      Modo demonstração: as alterações valem só nesta tela e somem ao recarregar. Serão gravadas quando o banco for integrado.
    </p>
  );
}