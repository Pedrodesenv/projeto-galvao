import { Tag } from "@/components/admin/ui";
import { InviteToggle, StaffRowActions, type StaffRow } from "@/components/admin/staff-admin";
import { MATRIX, ROLE_LABEL } from "@/lib/access";
import { pool } from "@/lib/db";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Usuários e permissões · Admin" };

const fmtLast = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(d).replace(",", "") : "Nunca acessou";

export default async function UsuariosPage() {
  const me = await requireSection("/admin/usuarios");
  const { rows } = await pool.query(
    `select p.id, p.full_name, p.role, p.active, u.email,
            (select max(s."createdAt") from "session" s where s."userId" = p.id) as last
       from profiles p join "user" u on u.id = p.id
      where p.role <> 'corretor' order by p.active desc, p.full_name`,
  );
  const staff: (StaffRow & { last: Date | null })[] = rows.map((r) => ({ id: r.id, name: r.full_name, email: r.email, role: r.role, active: r.active, last: r.last }));

  return (
    <>
      <InviteToggle />
      <section className="card overflow-x-auto">
        <table className="a-table min-w-[760px]">
          <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Último acesso</th><th>Ações</th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id} className={s.active ? "" : "opacity-60"}>
                <td className="font-semibold">{s.name}{!s.active && <span className="ml-2 text-xs font-normal text-muted">desativado</span>}</td>
                <td className="text-[13px]">{s.email}</td>
                <td><Tag tone="neutral">{ROLE_LABEL[s.role]}</Tag></td>
                <td className="text-[13px]">{fmtLast(s.last)}</td>
                <td><StaffRowActions row={s} self={s.id === me.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card overflow-x-auto">
        <table className="a-table min-w-[640px]">
          <thead><tr><th>Área</th><th>Administrador</th><th>Comercial</th><th>Marketing</th></tr></thead>
          <tbody>
            {MATRIX.map(([area, ...roles]) => (
              <tr key={area}>
                <td className="font-semibold">{area}</td>
                {roles.map((ok, i) => <td key={i}>{ok ? "✓" : "—"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
