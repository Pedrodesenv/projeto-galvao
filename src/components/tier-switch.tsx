"use client";

import { useRouter } from "next/navigation";
import { TIER_COOKIE, TIER_LABEL, type Tier } from "@/lib/tier-shared";

/** Seletor de demonstração: alterna entre as visões Parceiro GA e Parceiro Haus. Remover na integração. */
export function TierSwitch({ tier }: { tier: Tier }) {
  const router = useRouter();

  function choose(t: Tier) {
    document.cookie = `${TIER_COOKIE}=${t}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <div className="rounded-lg border border-dashed border-side-line p-2.5">
      <div className="mb-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-side-muted">
        Demonstração · ver como
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {(["ga", "haus"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => choose(t)}
            aria-pressed={tier === t}
            className={`rounded px-2 py-1.5 text-[11px] font-medium transition ${
              tier === t
                ? "bg-side-ink text-side"
                : "border border-side-line text-side-muted hover:bg-side-hover hover:text-side-ink"
            }`}
          >
            {TIER_LABEL[t]}
          </button>
        ))}
      </div>
    </div>
  );
}