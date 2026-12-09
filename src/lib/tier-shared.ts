/** Categorias do corretor no Conexão GA. Sem imports de servidor: pode ser usado em componentes de cliente. */
export type Tier = "ga" | "haus";

export const TIER_COOKIE = "ga-tier";

export const TIER_LABEL: Record<Tier, string> = {
  ga: "Parceiro GA",
  haus: "Parceiro Haus",
};

/** Link da comunidade do WhatsApp. Peça o endereço ao cliente e troque o "#". */
export const COMMUNITY_URL = "#";