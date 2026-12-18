import { RankingView } from "@/components/ranking-view";
import { ME, getRanking } from "@/lib/conexao";

export const metadata = { title: "Ranking · Conexão GA" };

export default async function RankingPage() {
  const rows = await getRanking();
  return <RankingView rows={rows} updated={ME.rankUpdated} myName={ME.name} />;
}
