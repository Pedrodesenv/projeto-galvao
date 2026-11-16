import { PageHeader } from "@/components/ui";

const blocks = [
  { t: "Como ganhar pontos", d: "A cada venda válida, você acumula pontos dentro da campanha ativa. A regra exata de pontuação é definida pela Galvão Amorim e aparece aqui assim que for publicada." },
  { t: "Níveis", d: "Seu nível (Bronze, Prata, Ouro ou Diamante) depende de quantas vendas válidas você fez nos últimos 18 meses. Quanto maior o nível, mais benefícios e prêmios disponíveis." },
  { t: "Validade dos pontos", d: "Os pontos vencem com o tempo. Você vê no seu extrato quantos pontos vencem e em qual data, para trocar antes." },
  { t: "Troca de prêmios", d: "Escolha o prêmio e clique em Solicitar troca. Seus pontos ficam reservados, nossa equipe entra em contato e fecha a troca com você. Quando for concluída, os pontos são descontados. Se o pedido for cancelado, eles voltam ao seu saldo." },
];

export default function ComoFunciona() {
  return (
    <>
      <PageHeader title="Como funciona" subtitle="As regras do programa de relacionamento." />
      <div className="grid gap-4 md:grid-cols-2">
        {blocks.map((b, i) => (
          <section key={b.t} className="card p-5">
            <div className="text-xs font-bold text-muted">0{i + 1}</div>
            <h2 className="mt-1 text-lg font-bold">{b.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{b.d}</p>
          </section>
        ))}
      </div>
    </>
  );
}
