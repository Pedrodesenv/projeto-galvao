import type { ProductIconKey } from "@/lib/conexao";

/**
 * Ícones de linha de cada tipo de prêmio. São provisórios: quando a Galvão Amorim enviar as fotos oficiais
 * dos produtos, troque este componente por uma <img> com a foto (fundo claro).
 */
const PATHS: Record<ProductIconKey, React.ReactNode> = {
  watch: <><circle cx="12" cy="12" r="5" /><path d="M9.5 7.2 10.2 3h3.6l.7 4.2M9.5 16.8 10.2 21h3.6l.7-4.2M12 9.5V12l1.8 1.2" /></>,
  bag: <><path d="M5 9h14l1 11H4z" /><path d="M9 9V7a3 3 0 0 1 6 0v2" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M11 18.5h2" /></>,
  laptop: <><rect x="5" y="5" width="14" height="10" rx="1" /><path d="M3 18.5h18" /></>,
  suitcase: <><rect x="6" y="7" width="12" height="13" rx="2" /><path d="M9.5 7V4.5h5V7M9.5 11v5M14.5 11v5" /></>,
  plane: <path d="M21 4 3 11l6 2 2 6 3-4 5 3z" />,
  hotel: <><path d="M3 20V6M3 12h18v8M3 17h18" /><path d="M7 12V9h4v3" /></>,
  pen: <><path d="M4 20l1-4L17 4l3 3L8 19z" /><path d="M14 7l3 3" /></>,
  perfume: <><rect x="7" y="10" width="10" height="10" rx="1.5" /><path d="M10 10V7h4v3M11 7V4h2v3" /></>,
  plate: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.5" /></>,
  belt: <><rect x="3" y="9.5" width="18" height="5" rx="1" /><rect x="9.5" y="8" width="5" height="8" rx="1" /></>,
  sandal: <><path d="M3 17h17l1-3-6-1-3-5-3 3-4 1z" /><path d="M3 20h18" /></>,
};

export function ProductIcon({ name, className = "size-8" }: { name: ProductIconKey; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
