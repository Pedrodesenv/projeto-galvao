import type { ReactNode } from "react";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold uppercase tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card p-5">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="mt-2 text-3xl font-extrabold">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}

const levelColor: Record<string, string> = {
  Bronze: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  Prata: "bg-slate-400/20 text-ink",
  Ouro: "bg-yellow-400/15 text-yellow-700 dark:text-yellow-300",
  Diamante: "bg-cyan-400/15 text-cyan-700 dark:text-cyan-300",
};

export function LevelBadge({ name }: { name: string }) {
  return <span className={`rounded-md px-2 py-1 text-[11px] font-bold uppercase ${levelColor[name] ?? ""}`}>{name}</span>;
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "ok" | "info" | "bad" | "brand" }) {
  const t = {
    muted: "bg-ink/5 text-muted", ok: "bg-ok/15 text-ok", info: "bg-info/15 text-info",
    bad: "bg-bad/15 text-bad", brand: "bg-brand/15 text-brand",
  }[tone];
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${t}`}>{children}</span>;
}
