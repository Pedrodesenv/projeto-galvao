import { availablePoints, getBrokers, getLevels, getRequests, levelFor } from "@/lib/data";

const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export async function GET() {
  const [brokers, levels, requests] = await Promise.all([getBrokers(), getLevels(), getRequests()]);
  const header = ["Corretor", "E-mail", "Nivel", "Vendas (18m)", "VGV (R$)", "Atendimentos", "Pontos disponiveis", "Pontos trocados"];
  const lines = brokers.map((b) => [
    b.name, b.email, levelFor(b.salesInWindow, levels).name, b.salesInWindow, (b.vgvCents / 100).toFixed(2),
    b.attendances, availablePoints(b),
    requests.filter((r) => r.brokerId === b.id && r.status === "concluido").reduce((s, r) => s + r.pointsCost, 0),
  ]);
  const csv = "﻿" + [header, ...lines].map((l) => l.map(esc).join(";")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="relatorio-corretores.csv"',
    },
  });
}
