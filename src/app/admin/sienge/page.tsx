import { requireSection } from "@/lib/session";
import { SiengeSync } from "@/components/sienge-sync";
import { PageHeader, Stat } from "@/components/ui";
import { pool } from "@/lib/db";

export default async function SiengePage() {
  await requireSection("/admin/sienge");
  const r = await pool.query(
    `select (select count(*) from brokers where sienge_id is not null)::int as brokers,
            (select count(*) from sales where source = 'sienge')::int as sales,
            (select max(created_at) from audit_log where action = 'sienge_sincronizado') as last`,
  );
  const { brokers, sales, last } = r.rows[0];
  return (
    <>
      <PageHeader title="Sienge" subtitle="Importa vendas e corretores do Sienge. Só lê, nunca altera nada lá. Pode sincronizar quantas vezes quiser." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Corretores do Sienge" value={brokers} />
        <Stat label="Vendas importadas" value={sales} />
        <Stat label="Última sincronização" value={last ? new Date(last).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "Nunca"} />
      </div>
      <SiengeSync />
      <p className="mt-6 max-w-xl text-xs text-muted">
        Corretores novos entram sem acesso ao portal e com e-mail provisório. Para liberar o login, abra o corretor em
        &ldquo;Corretores&rdquo; e informe o e-mail verdadeiro.
      </p>
    </>
  );
}
