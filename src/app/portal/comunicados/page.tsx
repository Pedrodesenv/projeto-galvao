import { ComunicadosList } from "@/components/comunicados-list";
import { getNotices } from "@/lib/conexao";

export const metadata = { title: "Comunicados · Conexão GA" };

export default async function ComunicadosPage() {
  const notices = await getNotices();
  return <ComunicadosList notices={notices} />;
}