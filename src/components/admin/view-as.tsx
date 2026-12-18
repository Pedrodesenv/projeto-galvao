"use client";

import { useRouter } from "next/navigation";
import { ROLE_LABEL, STAFF_ROLES, type StaffRole } from "@/lib/access";

const COOKIE = "ga-admin-view";

function setView(r: StaffRole) {
  document.cookie = `${COOKIE}=${r}; path=/; max-age=31536000; samesite=lax`;
}

/** Seletor "Ver como" do administrador: mostra o painel como Comercial ou Marketing veriam. */
export function ViewAs({ current }: { current: string }) {
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="text-[10px] uppercase tracking-[0.16em] text-side-muted">Ver como</span>
      {STAFF_ROLES.map((r) => (
        <button key={r} type="button" aria-pressed={current === r}
          onClick={() => { setView(r); router.push("/admin"); router.refresh(); }}
          className={`min-h-[34px] px-3 text-xs font-bold transition ${current === r ? "border border-side-ink bg-side-ink text-side" : "border border-side-line text-side-ink/85 hover:bg-side-hover"}`}>
          {ROLE_LABEL[r]}
        </button>
      ))}
    </div>
  );
}
