import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { CadastrosAdmin, type Signup } from "@/components/admin/cadastros-admin";
import { pool } from "@/lib/db";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Cadastros · Admin" };

type Row = {
  id: string; full_name: string; cpf: string; creci: string; email: string; phone: string;
  agency: string | null; created_at: Date; reviewed_at: Date | null; status: Signup["status"];
};

export default async function Page() {
  const user = await requireSection("/admin/cadastros");
  const { rows } = await pool.query<Row>(`select * from broker_signups order by created_at desc limit 300`);
  const items: Signup[] = rows.map((r) => ({
    id: r.id, name: r.full_name, cpf: r.cpf, creci: r.creci, email: r.email, phone: r.phone, agency: r.agency,
    createdAt: r.created_at.toISOString(), reviewed: r.reviewed_at !== null, status: r.status,
  }));
  const weekAgo = Date.now() - 7 * 864e5;

  return (
    <>
      <AdminHeader title="Cadastros" subtitle="Corretores que se cadastraram pelo primeiro acesso. Eles entram na hora como Parceiro GA; a equipe confere o CRECI." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Cadastros" value={items.length} />
        <Stat label="Últimos 7 dias" value={items.filter((s) => new Date(s.createdAt).getTime() > weekAgo).length} />
        <Stat label="CRECI a conferir" value={items.filter((s) => !s.reviewed).length} />
        <Stat label="Desativados" value={items.filter((s) => s.status === "recusado").length} />
      </div>
      <CadastrosAdmin items={items} canEdit={user.role === "admin"} />
    </>
  );
}