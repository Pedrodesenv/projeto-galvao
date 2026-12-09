import type { NoticeKind } from "@/lib/conexao";

const PATHS: Record<NoticeKind, React.ReactNode> = {
  novidade: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>,
  evento: <><rect x="3.5" y="5" width="17" height="16" rx="1.5" /><path d="M3.5 9.5h17M8.5 3v4M15.5 3v4M8 14h3M13 14h3M8 17.5h3" /></>,
  aviso: <><path d="M18 8a6 6 0 1 0-12 0c0 7-2.5 7-2.5 9h17C20.5 15 18 15 18 8z" /><path d="M10.5 21h3" /></>,
  programa: <><path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5" /><path d="M10 21v-5h4v5" /></>,
};

/** Miniatura quadrada com ícone e, se não lido, a bolinha no canto. */
export function NoticeThumb({ kind, unread, size = "md" }: { kind: NoticeKind; unread?: boolean; size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-16" : "size-14";
  return (
    <div className={`relative grid ${box} shrink-0 place-items-center bg-surface-2 text-muted`}>
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {PATHS[kind]}
      </svg>
      {unread && <span className="absolute -right-1 -top-1 size-2 rounded-full bg-brand" aria-label="Não lido" />}
    </div>
  );
}