"use client";

import { useRouter } from "next/navigation";
import { TIER_COOKIE } from "@/lib/tier-shared";

/** DEMONSTRAÇÃO: simula a primeira venda (vira Parceiro Haus) e abre a tela de boas-vindas. Remover na integração. */
export function SimulateSale({ className = "" }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        document.cookie = `${TIER_COOKIE}=haus; path=/; max-age=31536000; samesite=lax`;
        router.push("/portal/bem-vindo");
        router.refresh();
      }}
    >
      Simular primeira venda
    </button>
  );
}