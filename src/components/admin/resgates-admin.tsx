"use client";

import { useState } from "react";
import { ADMIN_ORDERS, ORDER_STAGES, fmt } from "@/lib/admin-demo";
import { AHead, ATable, DemoLine, Tag, useToast } from "./ui";

export function ResgatesAdmin() {
  const { say, node } = useToast();
  const [orders, setOrders] = useState(ADMIN_ORDERS.map((o) => ({ ...o })));
  return (
    <>
      <AHead eyebrow="Resgates" title="Pedidos da Wishlist GA"
        sub="Prazo de entrega: até 60 dias após a confirmação. A publicação nas redes libera o próximo resgate do corretor." />
      <ATable minWidth={1040} head={["Pedido", "Corretor", "Item", "Pontos", "Prazo", "Status", "Publicação", "Ações"]}>
        {orders.map((o) => {
          const next = ORDER_STAGES[o.stage + 1];
          return (
            <tr key={o.code}>
              <td className="text-[13px] font-bold">{o.code}</td>
              <td className="font-semibold">{o.who}</td>
              <td><span className="block">{o.item}</span><span className="mt-0.5 block text-xs text-muted">{o.variant}</span></td>
              <td>{fmt(o.pts)}</td>
              <td className="text-[13px]">{o.stage === 3 ? o.due : `até ${o.due}`}</td>
              <td><Tag tone={o.stage === 3 ? "ok" : "pend"}>{ORDER_STAGES[o.stage]}</Tag></td>
              <td className="text-[13px]">{o.stage < 3 ? "—" : o.post ? "Validada ✓" : "Aguardando post"}</td>
              <td><div className="flex flex-wrap gap-1.5">
                {o.stage < 3 && <button className="a-btn a-sm" type="button" onClick={() => {
                  setOrders(orders.map((x) => (x.code === o.code ? { ...x, stage: x.stage + 1, due: x.stage + 1 === 3 ? `Entregue ${new Date().toLocaleDateString("pt-BR")}` : x.due } : x)));
                  say(`Pedido ${o.code}: ${next}. O corretor acompanha em "Meus resgates".`);
                }}>Marcar: {next}</button>}
                {o.stage === 3 && !o.post && <button className="a-btn2 a-sm" type="button" onClick={() => {
                  setOrders(orders.map((x) => (x.code === o.code ? { ...x, post: true } : x)));
                  say("Publicação validada. Próximos resgates liberados.");
                }}>Validar post</button>}
              </div></td>
            </tr>
          );
        })}
      </ATable>
      <DemoLine />
      {node}
    </>
  );
}
