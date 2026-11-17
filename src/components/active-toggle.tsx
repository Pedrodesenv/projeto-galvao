"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setCampaignActive, setRewardActive } from "@/app/admin-actions";

/** Botão Ativar/Desativar para prêmios e campanhas. */
export function ActiveToggle({ kind, id, active, className = "btn-ghost" }: { kind: "reward" | "campaign"; id: string; active: boolean; className?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <>
      <button
        className={`${className} disabled:opacity-60`}
        disabled={pending}
        onClick={() => start(async () => {
          setError("");
          const r = await (kind === "reward" ? setRewardActive(id, !active) : setCampaignActive(id, !active));
          if (!r.ok) setError(r.error ?? "Erro.");
          router.refresh();
        })}
      >
        {active ? (kind === "campaign" ? "Encerrar" : "Desativar") : "Ativar"}
      </button>
      {error && <span role="alert" className="text-xs text-bad">{error}</span>}
    </>
  );
}
