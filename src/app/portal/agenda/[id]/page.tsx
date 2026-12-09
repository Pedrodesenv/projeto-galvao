import { notFound } from "next/navigation";
import { EventDetail } from "@/components/event-detail";
import { getEvents } from "@/lib/conexao";

export const metadata = { title: "Evento · Conexão GA" };

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = (await getEvents()).find((e) => e.id === id);
  if (!event) notFound();
  return <EventDetail event={event} />;
}