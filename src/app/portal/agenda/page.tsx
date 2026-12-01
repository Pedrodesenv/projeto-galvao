import { AgendaList } from "@/components/agenda-list";
import { getEvents } from "@/lib/conexao";

export const metadata = { title: "Agenda & treinamentos · Conexão GA" };

export default async function AgendaPage() {
  const events = await getEvents();
  return <AgendaList events={events} />;
}