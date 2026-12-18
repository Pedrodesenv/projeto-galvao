"use client";

import type { Tier } from "@/lib/tier-shared";

/**
 * O seletor de demonstração "Ver como GA/Haus" foi desligado: a categoria agora vem do cadastro
 * do corretor (brokers.tier) e só o admin altera, em /admin/parceiros.
 */
export function TierSwitch(_: { tier: Tier; light?: boolean }) {
  return null;
}