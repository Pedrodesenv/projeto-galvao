"use client";

import { useEffect, useRef, useState } from "react";

/** Cabeçalho de seção do painel: rótulo, título, texto e ação à direita. */
export function AHead({ eyebrow, title, sub, action }: { eyebrow: string; title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="a-eyebrow">{eyebrow}</div>
        <h1 className="a-h1">{title}</h1>
        {sub && <p className="a-sub">{sub}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export const TAG = {
  haus: "bg-side text-side-ink",
  ga: "border border-line text-ink/70",
  pend: "bg-[#F4E9D8] text-[#6B4A1E]",
  ok: "bg-[#E3EEE6] text-[#2F5A3E]",
  bad: "bg-[#F3E1DD] text-[#7E3326]",
  neutral: "bg-surface-2 text-brand",
} as const;

export function Tag({ tone, children }: { tone: keyof typeof TAG; children: React.ReactNode }) {
  return <span className={`a-tag ${TAG[tone]}`}>{children}</span>;
}

export function Chips<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([k, l]) => (
        <button key={k} type="button" onClick={() => onChange(k)} aria-pressed={value === k}
          className={`a-chip ${value === k ? "border-ink bg-ink text-bg" : "border-line bg-transparent text-ink"}`}>{l}</button>
      ))}
    </div>
  );
}

export function Toggle({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick}
      className={`relative h-[26px] w-11 rounded-full transition ${on ? "bg-ink" : "bg-line"}`}>
      <span className={`absolute top-[3px] size-5 rounded-full bg-white transition-all ${on ? "left-[21px]" : "left-[3px]"}`} />
    </button>
  );
}

/** Aviso rápido no rodapé (mesmo do protótipo). */
export function useToast() {
  const [msg, setMsg] = useState("");
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (t.current) clearTimeout(t.current); }, []);
  const say = (m: string) => { setMsg(m); if (t.current) clearTimeout(t.current); t.current = setTimeout(() => setMsg(""), 3000); };
  const node = msg ? (
    <div role="status" className="fixed bottom-7 left-1/2 z-[60] max-w-[90vw] -translate-x-1/2 bg-side px-[22px] py-3.5 text-sm text-side-ink shadow-lg">{msg}</div>
  ) : null;
  return { say, node };
}

/** Tabela com rolagem lateral no celular. */
export function ATable({ minWidth, head, children }: { minWidth: number; head: string[]; children: React.ReactNode }) {
  return (
    <section className="card overflow-x-auto">
      <table className="a-table" style={{ minWidth }}>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </section>
  );
}

export const DEMO = "Demonstração: as mudanças nesta tela ainda não são gravadas no banco.";
export function DemoLine() {
  return <p className="m-0 text-xs text-muted">{DEMO}</p>;
}
