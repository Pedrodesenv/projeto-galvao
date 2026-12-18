import Link from "next/link";
import { canAccess } from "@/lib/access";
import { DEMO_COUNTS } from "@/lib/admin-demo";
import { getPendingSignups } from "@/lib/data";
import { pool } from "@/lib/db";
import { requireSection } from "@/lib/session";

export const metadata = { title: "Visão geral · Admin" };

function greeting() {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()));
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

const ACTION_TEXT: Record<string, string> = {
  cadastro_aprovado: "Cadastro aprovado como Parceiro GA",
  cadastro_recusado: "Cadastro recusado",
  faixa_alterada: "Categoria do corretor alterada",
  corretor_criado: "Corretor cadastrado pela equipe",
  corretor_editado: "Dados de corretor atualizados",
  corretor_desativado: "Acesso de corretor desativado",
  corretor_reativado: "Acesso de corretor reativado",
  senha_redefinida: "Senha provisória gerada para corretor",
  pontos_ajustados: "Ajuste manual de pontos",
  usuario_criado: "Usuário da equipe criado",
  usuario_alterado: "Perfil de usuário da equipe alterado",
};

export default async function Dashboard() {
  const me = await requireSection("/admin");
  const [signups, log] = await Promise.all([
    me.role === "marketing" ? Promise.resolve(0) : getPendingSignups(),
    pool.query(
      `select a.action, a.detail, a.created_at, coalesce(p.full_name, 'Sistema') as who,
              coalesce(b.full_name, '') as broker
         from audit_log a
         left join profiles p on p.id = a.actor_id
         left join brokers b on a.entity = 'broker' and b.id::text = a.entity_id
        order by a.created_at desc limit 7`,
    ).then((r) => r.rows),
  ]);

  const pend = [
    { href: "/admin/corretores", label: "Cadastros a aprovar", value: signups, hint: "Conferir CRECI e liberar acesso" },
    { href: "/admin/agenda", label: "Inscrições a confirmar", value: DEMO_COUNTS.eventos, hint: "Confirmação vai por e-mail" },
    { href: "/admin/resgates", label: "Resgates em andamento", value: DEMO_COUNTS.resgates, hint: "Prazo de 60 dias por pedido" },
    { href: "/admin/vendas", label: "Pontos a liberar", value: DEMO_COUNTS.vendas, hint: "Vendas aguardando a comissão" },
  ].filter((p) => canAccess(me.role, p.href));

  const shortcuts = [
    { href: "/admin/vendas?novo=venda", base: "/admin/vendas", label: "Lançar venda" },
    { href: "/admin/comunicados?novo=1", base: "/admin/comunicados", label: "Novo comunicado" },
    { href: "/admin/agenda?novo=1", base: "/admin/agenda", label: "Novo evento", noCom: true },
    { href: "/admin/empreendimentos", base: "/admin/empreendimentos", label: "Atualizar tabela" },
    { href: "/admin/wishlist?novo=1", base: "/admin/wishlist", label: "Adicionar produto" },
  ].filter((q) => canAccess(me.role, q.base) && !(q.noCom && me.role === "comercial"));

  const when = (d: Date) =>
    new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })
      .format(d).replace(",", " ·").replace(":", "h");

  return (
    <>
      <div>
        <div className="a-eyebrow">Visão geral</div>
        <h1 className="a-h1">{greeting()}, equipe GA.</h1>
        <p className="a-sub">Tudo o que precisa da sua atenção no Conexão GA.</p>
      </div>

      <section className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
        {pend.map((p) => (
          <Link key={p.href} href={p.href} className="card flex flex-col gap-1.5 p-5 text-left transition hover:border-brand">
            <span className="a-eyebrow">{p.label}</span>
            <span className="font-display text-4xl font-light leading-tight text-brand">{p.value}</span>
            <span className="text-[13px] text-muted">{p.hint}</span>
          </Link>
        ))}
      </section>

      <section className="flex flex-wrap gap-4">
        <div className="card flex-[1_1_300px] p-[22px]">
          <h2 className="text-base font-semibold">Atalhos</h2>
          <div className="mt-3.5 grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
            {shortcuts.map((q) => <Link key={q.label} href={q.href} className="a-btn2 !justify-start">{q.label}</Link>)}
          </div>
        </div>
        <div className="card flex-[2_1_420px] p-[22px]">
          <h2 className="text-base font-semibold">Atividade recente</h2>
          <div className="mt-2">
            {log.length === 0 && <p className="py-3 text-sm text-muted">Nenhuma atividade registrada ainda. Aprovações, mudanças de categoria e ajustes aparecem aqui.</p>}
            {log.map((l, i) => (
              <div key={i} className="flex gap-3.5 border-b border-surface-2 py-[11px] text-sm">
                <span className="w-[92px] flex-none pt-0.5 text-xs text-muted">{when(l.created_at)}</span>
                <span className="flex-1">
                  {ACTION_TEXT[l.action] ?? l.action}{l.broker ? `: ${l.broker}` : ""}
                  {l.action === "faixa_alterada" && l.detail?.tier ? ` (${l.detail.tier === "haus" ? "Parceiro Haus" : "Parceiro GA"})` : ""}
                  {" "}<span className="text-xs text-muted">· {l.who}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
