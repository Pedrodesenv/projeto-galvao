import { PageHeader } from "@/components/ui";

export function AdminHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return <PageHeader title={title} subtitle={subtitle} />;
}

/** Bloco no padrão do portal: cartão reto com título fino. */
export function Section({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card p-6 ${className}`}>
      <h2 className="mb-5 text-lg font-normal">{title}</h2>
      {children}
    </section>
  );
}

export function DemoNote() {
  return (
    <p className="mb-4 mt-6 border border-dashed border-line px-4 py-2.5 text-xs font-light text-muted">
      Modo demonstração: as alterações valem só nesta tela e somem ao recarregar. Serão gravadas quando o banco for integrado.
    </p>
  );
}