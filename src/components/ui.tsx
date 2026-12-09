import type { ReactNode } from "react";

/** Título de página no padrão Conexão GA: fino, caixa alta e espaçado. */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="h-page">{title}</h1>
        {subtitle && <p className="mt-3 max-w-[62ch] text-sm font-light leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Cartão de número (KPI). */
export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card px-5 py-6">
      <div className="kicker">{label}</div>
      <div className="figure mt-4 text-[32px] leading-none">{value}</div>
      {hint && <div className="mt-3 text-xs font-light text-muted">{hint}</div>}
    </div>
  );
}

const levelColor: Record<string, string> = {
  Bronze: "bg-orange-500/15 text-orange-700 dark:text-orange-400",
  Prata: "bg-slate-400/20 text-ink",
  Ouro: "bg-yellow-400/15 text-yellow-700 dark:text-yellow-300",
  Diamante: "bg-cyan-400/15 text-cyan-700 dark:text-cyan-300",
};

export function LevelBadge({ name }: { name: string }) {
  return <span className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${levelColor[name] ?? ""}`}>{name}</span>;
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "ok" | "info" | "bad" | "brand" }) {
  const t = {
    muted: "bg-surface-2 text-muted", ok: "bg-ok/15 text-ok", info: "bg-info/15 text-info",
    bad: "bg-bad/15 text-bad", brand: "bg-brand/15 text-brand",
  }[tone];
  return <span className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${t}`}>{children}</span>;
}