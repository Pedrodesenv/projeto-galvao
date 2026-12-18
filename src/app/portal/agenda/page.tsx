import { AgendaList } from "@/components/agenda-list";
import { getEvents } from "@/lib/conexao";
import { getTier } from "@/lib/tier";

export const metadata = { title: "Agenda & treinamentos · Conexão GA" };

export default async function AgendaPage() {
  const tier = await getTier();
  const events = (await getEvents()).filter((e) => tier === "haus" || !e.inviteOnly);
  return <AgendaList events={events} />;
}
