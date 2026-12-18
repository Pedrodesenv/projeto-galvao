"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { type CatalogItem, type Notice, type PortalEvent, type Redemption, type StatementRow } from "@/lib/conexao";
import type { Tier } from "@/lib/tier-shared";

/** Saldo mínimo para qualquer resgate (item 7 do regulamento). */
export const MIN_SALDO = 1000;

export type PortalInitial = {
  tier: Tier;
  /** Nome do corretor logado. */
  name: string;
  balance: number;
  pending: number;
  redeemed: number;
  moves: StatementRow[];
  orders: Redemption[];
  notices: Notice[];
  events: PortalEvent[];
  favs: string[];
};

type EventStatus = { inscrito: boolean; listaEspera: boolean; vagas: number; esgotado: boolean };

type Ctx = {
  tier: Tier;
  name: string;
  firstName: string;
  haus: boolean;
  balance: number;
  pending: number;
  redeemed: number;
  moves: StatementRow[];
  orders: Redemption[];
  lastOrder: Redemption | null;
  favs: string[];
  isFav: (id: string) => boolean;
  toggleFav: (id: string) => void;
  /** Precisa de pelo menos 1.000 pts de saldo e do valor do item. */
  need: (item: CatalogItem) => number;
  canAfford: (item: CatalogItem) => boolean;
  variants: Record<string, string>;
  setVariant: (group: string, value: string) => void;
  /** Garante a seleção padrão das variações do item aberto (não zera ao voltar da confirmação). */
  ensureVariants: (item: CatalogItem) => void;
  redeem: (item: CatalogItem) => Redemption;
  notices: Notice[];
  unread: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  events: PortalEvent[];
  eventStatus: (e: PortalEvent) => EventStatus;
  joinEvent: (e: PortalEvent) => void;
  cancelEvent: (e: PortalEvent) => void;
  toast: string;
  say: (msg: string) => void;
};

const PortalCtx = createContext<Ctx | null>(null);

export function usePortal(): Ctx {
  const v = useContext(PortalCtx);
  if (!v) throw new Error("usePortal precisa estar dentro de <PortalStateProvider>");
  return v;
}

/**
 * Estado da demonstração do portal: saldo, favoritos, resgates, inscrições e comunicados lidos.
 * Vive no layout, então atravessa a navegação entre telas (como no protótipo). Na integração, cada função
 * vira uma server action que grava no banco; as telas não precisam mudar.
 */
export function PortalStateProvider({ initial, children }: { initial: PortalInitial; children: React.ReactNode }) {
  const haus = initial.tier === "haus";
  const [balance, setBalance] = useState(haus ? initial.balance : 0);
  const [redeemed, setRedeemed] = useState(initial.redeemed);
  const [moves, setMoves] = useState(initial.moves);
  const [orders, setOrders] = useState(initial.orders);
  const [lastOrder, setLastOrder] = useState<Redemption | null>(null);
  const [favs, setFavs] = useState(initial.favs);
  const [sel, setSel] = useState<{ itemId: string; values: Record<string, string> }>({ itemId: "", values: {} });
  const variants = sel.values;
  const [read, setRead] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(initial.notices.map((n) => [n.id, n.read])),
  );
  const [going, setGoing] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(initial.events.filter((e) => e.enrolled).map((e) => [e.id, true])),
  );
  const [waiting, setWaiting] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(42);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const say = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2800);
  }, []);

  const toggleFav = useCallback((id: string) => {
    setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, []);

  const need = useCallback((item: CatalogItem) => Math.max(MIN_SALDO, item.points), []);
  const canAfford = useCallback((item: CatalogItem) => haus && balance >= Math.max(MIN_SALDO, item.points), [haus, balance]);

  const ensureVariants = useCallback((item: CatalogItem) => {
    setSel((cur) => cur.itemId === item.id ? cur : { itemId: item.id, values: Object.fromEntries((item.variants ?? []).map((g) => [g.label, g.options[0]])) });
  }, []);
  const setVariant = useCallback((group: string, value: string) => setSel((cur) => ({ ...cur, values: { ...cur.values, [group]: value } })), []);

  const redeem = useCallback((item: CatalogItem): Redemption => {
    seq.current += 1;
    const today = new Date();
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const due = new Date(today.getTime() + 60 * 24 * 3600 * 1000);
    const variant = Object.entries(variants).map(([k, v]) => `${k}: ${v}`).join(" · ") || "Versão única";
    const order: Redemption = {
      id: `n${seq.current}`, code: `GA-${String(seq.current).padStart(4, "0")}`, date: iso(today),
      brand: item.brand, name: item.name, variant, points: item.points, stage: 1, due: iso(due),
      note: "Quando receber, publique uma foto ou vídeo marcando @galvaoamorim em até 5 dias e envie o link por aqui. A publicação libera seus próximos resgates.",
      icon: item.icon,
    };
    setBalance((b) => b - item.points);
    setRedeemed((r) => r + item.points);
    setOrders((o) => [order, ...o]);
    setLastOrder(order);
    setMoves((m) => [
      { id: order.id, date: iso(today), title: `Resgate · ${item.brand}`, detail: `${item.name} · pedido ${order.code}`, status: "debitado", points: -item.points },
      ...m,
    ]);
    return order;
  }, [variants]);

  const notices = useMemo(() => initial.notices.map((n) => ({ ...n, read: !!read[n.id] })), [initial.notices, read]);
  const unread = notices.filter((n) => !n.read).length;
  const markRead = useCallback((id: string) => setRead((r) => ({ ...r, [id]: true })), []);
  const markAllRead = useCallback(() => {
    setRead(Object.fromEntries(initial.notices.map((n) => [n.id, true])));
    say("Todos os comunicados foram marcados como lidos.");
  }, [initial.notices, say]);

  const eventStatus = useCallback((e: PortalEvent): EventStatus => {
    const inscrito = !!going[e.id];
    const listaEspera = !!waiting[e.id];
    // Vagas livres = o que o servidor informou, ajustado pela inscrição feita nesta sessão.
    const vagas = Math.max(0, e.seatsLeft + (e.enrolled ? 1 : 0) - (inscrito ? 1 : 0));
    return { inscrito, listaEspera, vagas, esgotado: vagas === 0 };
  }, [going, waiting]);

  const joinEvent = useCallback((e: PortalEvent) => {
    const st = eventStatus(e);
    if (st.esgotado) {
      setWaiting((w) => ({ ...w, [e.id]: true }));
      say("Você entrou na lista de espera. Avisaremos se uma vaga abrir.");
    } else {
      setGoing((g) => ({ ...g, [e.id]: true }));
      say("Inscrição confirmada! Enviamos a confirmação para o seu e-mail e WhatsApp.");
    }
  }, [eventStatus, say]);

  const cancelEvent = useCallback((e: PortalEvent) => {
    setGoing((g) => { const n = { ...g }; delete n[e.id]; return n; });
    setWaiting((w) => { const n = { ...w }; delete n[e.id]; return n; });
    say("Obrigado por avisar. Sua vaga foi liberada para outro corretor.");
  }, [say]);

  const value: Ctx = {
    tier: initial.tier, name: initial.name, firstName: initial.name.split(" ")[0], haus, balance, pending: haus ? initial.pending : 0, redeemed, moves, orders, lastOrder,
    favs, isFav: (id) => favs.includes(id), toggleFav, need, canAfford, variants, setVariant, ensureVariants, redeem,
    notices, unread, markRead, markAllRead, events: initial.events, eventStatus, joinEvent, cancelEvent, toast, say,
  };

  return (
    <PortalCtx.Provider value={value}>
      {children}
      {toast && (
        <div role="status" className="fixed bottom-24 left-1/2 z-[60] max-w-[90vw] -translate-x-1/2 bg-side px-5 py-3.5 text-sm text-side-ink shadow-lg md:bottom-7">
          {toast}
        </div>
      )}
    </PortalCtx.Provider>
  );
}
