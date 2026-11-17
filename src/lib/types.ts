export type Level = {
  id: number;
  name: string;
  minSales: number;
  benefits: string[];
};

export type Broker = {
  id: string;
  name: string;
  email: string;
  phone: string;
  creci: string;
  active: boolean;
  salesInWindow: number;
  vgvCents: number;
  attendances: number;
  points: number;
  reserved: number;
};

export type Reward = {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  minLevelId: number;
  featured: boolean;
  active: boolean;
  imageUrl: string;
  stock: number | null;      // null = ilimitado
  stockLeft: number | null;  // estoque menos pedidos em aberto; null = ilimitado
  campaignId: string | null;
};

export type RequestStatus = "novo" | "em_contato" | "concluido" | "cancelado";

export type RedemptionRequest = {
  id: string;
  brokerId: string;
  rewardId: string;
  pointsCost: number;
  status: RequestStatus;
  createdAt: string;
};

export type Campaign = {
  id: string;
  name: string;
  startsOn: string;
  endsOn: string;
  goalPoints: number;
};

export type CampaignFull = Campaign & { active: boolean };

export const STATUS_LABEL: Record<RequestStatus, string> = {
  novo: "Novo",
  em_contato: "Em contato",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

export type LedgerEntry = {
  id: string;
  brokerId: string;
  kind: "ganho" | "troca" | "vencido" | "ajuste";
  points: number;
  reason: string;
  date: string;
  expiresOn?: string;
};
