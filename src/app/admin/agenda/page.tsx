import { Stat } from "@/components/ui";
import { AdminHeader } from "@/components/admin/admin-header";
import { AgendaAdmin } from "@/components/admin/agenda-admin";
import { getEvents } from "@/lib/conexao";
import { requireStaff } from "@/lib/session";

export const metadata = { title: "Agenda · Admin" };

export default async function Page() {
  await requireStaff();
  const events = await getEvents();
  const taken = events.reduce((n, e) => n + (e.seatsTotal - e.seatsLeft), 0);
  return (
    <>
      <AdminHeader title="Agenda & treinamentos" subtitle="Crie encontros, defina vagas e acompanhe as inscrições dos corretores." />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Próximos eventos" value={events.length} />
        <Stat label="Inscrições" value={taken} />
        <Stat label="Vagas totais" value={events.reduce((n, e) => n + e.seatsTotal, 0)} />
        <Stat label="Por convite" value={events.filter((e) => e.inviteOnly).length} />
      </div>
      <AgendaAdmin initial={events} />
    </>
  );
}