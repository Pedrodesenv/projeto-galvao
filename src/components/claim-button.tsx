"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { requestReward } from "@/app/actions";

type Props = { rewardId: string; cost: number; available: number; minLevelName: string; levelOk: boolean; alreadyRequested?: boolean; soldOut?: boolean };

export function ClaimButton({ rewardId, cost, available, minLevelName, levelOk, alreadyRequested, soldOut }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const missing = cost - available;

  if (alreadyRequested) return <button disabled className="btn-ghost w-full justify-center opacity-70">Pedido em andamento ✓</button>;
  if (soldOut) return <button disabled className="btn-ghost w-full justify-center opacity-60">Esgotado</button>;
  if (!levelOk) return <button disabled className="btn-ghost w-full justify-center opacity-60">Requer nível {minLevelName}</button>;
  if (missing > 0) return <button disabled className="btn-ghost w-full justify-center opacity-60">Faltam {missing === 1 ? "1 pt" : `${missing} pts`}</button>;

  return (
    <>
      <button
        disabled={pending}
        onClick={() => start(async () => {
          setError("");
          const res = await requestReward(rewardId);
          if (!res.ok) setError(res.error);
          router.refresh();
        })}
        className="btn w-full justify-center disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Solicitar troca"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-bad">{error}</p>}
    </>
  );
}
