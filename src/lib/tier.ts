import "server-only";
import { cookies } from "next/headers";
import { getNotices, type Notice } from "@/lib/conexao";
import { TIER_COOKIE, type Tier } from "@/lib/tier-shared";

/**
 * Categoria do corretor logado.
 * DEMONSTRAÇÃO: enquanto os dados são de exemplo, vem de um cookie, trocado pelo
 * seletor do menu. Na integração, troque o corpo por uma consulta ao cadastro
 * (Parceiro GA até a primeira venda efetivada; depois, Parceiro Haus).
 */
export async function getTier(): Promise<Tier> {
  const v = (await cookies()).get(TIER_COOKIE)?.value;
  return v === "ga" ? "ga" : "haus";
}

/** Comunicados que a categoria pode ver (os exclusivos Haus ficam de fora para o GA). */
export async function visibleNotices(tier: Tier): Promise<Notice[]> {
  const all = await getNotices();
  return tier === "haus" ? all : all.filter((n) => !n.hausOnly);
}

export async function unreadCount(tier: Tier): Promise<number> {
  return (await visibleNotices(tier)).filter((n) => !n.read).length;
}