import { HomeView } from "@/components/home-view";
import { ME, getCatalog, getDevelopments } from "@/lib/conexao";

export const metadata = { title: "Início · Conexão GA" };

export default async function InicioPage() {
  const [catalog, devs] = await Promise.all([getCatalog(), getDevelopments()]);
  return <HomeView catalog={catalog} devs={devs} rank={ME.rank} />;
}
