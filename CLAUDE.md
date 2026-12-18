# Portal do Corretor — Galvão Amorim Construtora

Contexto do projeto, passado de uma conversa anterior para o Claude Code. Leia antes de qualquer tarefa.

## O que é
Portal web de relacionamento e incentivo de vendas para corretores parceiros. O corretor acumula pontos pelo valor que vende, acompanha desempenho e nível, troca pontos por prêmios e (fase 2) se inscreve em eventos.
Duas frentes: **Portal do Corretor** (cada corretor com seu login) e **Painel Administrativo** (equipe da empresa).
Escala: no mínimo 1.500 corretores. Web responsivo (computador e celular). Sem app nativo.

**Prazo da cliente: 10/12/2026**, "rodando inteirinho, com login e senha".
Quem desenvolve: Virtus Consultoria.

## O que a cliente pediu (resumo do áudio)
- O corretor entra com login e senha e vê um sistema de pontuação acumulada.
- Puxar do **Sienge** (a cliente escreveu "Cenge") o valor total de vendas por corretor.
- Puxar do **CRM Datacrazy** a quantidade de atendimentos, sem cadastro duplicado.
- Pontuação conforme o número de vendas, encaixando em categorias/níveis (ela citou 3; as telas de referência mostram 4).
- Cada prêmio tem pontos e uma categoria mínima (ex.: uma bolsa de luxo vale X pontos e fica na categoria tal).
- O corretor vê quais prêmios já pode trocar, ou se quer subir de patamar para prêmios mais caros. É "uma lojinha de troca de pontos" / "portalzinho de transparência".

## Regras de negócio decididas
- **Nível** = número de vendas válidas nos últimos 18 meses: Bronze (0), Prata (1–4), Ouro (5–9), Diamante (10+). Valores vindos das telas de referência; a cliente ainda confirma.
- **Pontos** vêm de **campanhas com prazo** (ex.: "Acelera LAVIE: Experiência Premium", 09/10/2026 a 30/04/2027, meta 10 pts, prêmios em 2/4/6/8/10 pts). A regra de pontuação (pontos por venda ou por R$ vendido) **ainda não foi definida**.
- **Troca de prêmio** só registra uma solicitação; não há pagamento na plataforma.
  1. Corretor escolhe o prêmio e clica em Solicitar troca.
  2. O pedido entra na fila do time comercial e os pontos ficam **reservados**.
  3. O comercial fecha a troca por fora.
  4. **Concluído** desconta os pontos; **Cancelado** devolve ao saldo.
  Status: Novo, Em contato, Concluído, Cancelado.
- Pontos vencem anualmente (a confirmar). Ajuste manual de pontos exige registrar quem fez.

## Fora do escopo
Pagamento/checkout, compra e entrega dos prêmios, alterações dentro do Datacrazy (só leitura), app nativo, custos de terceiros (WhatsApp, e-mail).

## Fases
- **MVP (até 10/12):** login, integração Sienge + Datacrazy, nível com barra de progresso, pontos da campanha, catálogo com Solicitar troca, painel admin básico.
- **Fase 2 (janeiro):** eventos e inscrições, WhatsApp (API oficial da Meta), Funil de vendas, Simulador, Tabelas, Base de clientes, Treinamentos, Materiais de apoio (módulos vistos nas telas de referência).
- **Plano B:** se a API do Sienge atrasar, a equipe sobe as vendas por planilha no painel admin; a integração automática entra depois.

## Pendências da cliente
Regra de pontuação · níveis e metas (3 ou 4, nomes e faixas) · lista de prêmios com pontos e categoria · acesso às APIs do Sienge e do Datacrazy (chave de API ou contato técnico) · número atual de corretores · WhatsApp na v1 ou só e-mail · identidade visual completa (logo original em SVG/PNG transparente).
Pergunta aberta: "LAVIE" é marca/empreendimento da Galvão Amorim ou só a referência visual das telas? Hoje aparece em dados de exemplo (campanha e benefícios dos níveis).

## Estado atual do código
- Stack: **Next.js 16** (App Router, TypeScript, Tailwind 4), fonte Outfit local. Banco: **Postgres no Neon** (decidido; não usar Supabase). Login: **Better Auth** (e-mail e senha, sem auto-cadastro) usando o `pg` direto (sem Drizzle). Deploy na Vercel. A connection string fica só em `.env.local` (`DATABASE_URL`), nunca no chat nem no Git.
- Next 16 tem mudanças: `params` é Promise, "middleware" virou `proxy.ts`, Cache Components ativo (leituras de sessão/dados dinâmicos precisam estar dentro de `<Suspense>`, e nunca no topo de um layout). Consulte `node_modules/next/dist/docs/` antes de escrever código (ver AGENTS.md).
- **Tudo roda no banco real** (sem dados de exemplo no código). `src/lib/data.ts` = leituras (SQL com `pg`), cada função valida quem chama (`requireUser/requireStaff/requireBroker`, em `src/lib/session.ts`). `src/app/actions.ts` = gravações (server actions): `requestReward` (corretor; transação com trava no corretor, valida prêmio ativo, nível, saldo e pedido duplicado; reserva pontos) e `setRequestStatus` (equipe; Novo→Em contato→Concluído, ou Cancelar; concluir desconta pelo trigger do banco; registra em `audit_log`).
- **Login** (`/login`): sessão de 7 dias, `src/proxy.ts` (filtro por cookie), perfis admin/comercial/corretor. Corretor não acessa `/admin`; equipe não usa `/portal`.
- **Painel admin** `/admin`: Dashboard, Corretores (+ detalhe), Níveis e metas, Catálogo de prêmios, Pedidos de troca (fila que grava), Relatórios (+ CSV).
- **Portal do Corretor** `/portal`: Minhas metas (nível, campanha, régua de prêmios, mapa de benefícios), Prêmios com Solicitar troca (grava), Pedidos e extrato de pontos, Como funciona. Responsivo, com navegação inferior no celular.
- Banco (`db/`, rodar nesta ordem; `npm run db:setup` faz tudo e é repetível): `schema.sql` (corretores, vendas, níveis, campanhas, prêmios, livro de pontos, pedidos, auditoria, views `broker_level` e `broker_balance`, trigger que desconta ao concluir), `002_auth.sql` (tabelas do Better Auth + vínculo com `profiles`), `003_attendances.sql` (atendimentos do Datacrazy).
- Dados de demonstração: `npm run db:seed` (15 corretores fictícios, campanha, 5 prêmios, vendas, pedidos; recusa rodar se já houver campanha/prêmios). `npm run db:seed -- email@corretor.com` dá histórico de exemplo a um corretor já criado.
- Visual: paleta **grafite e branco** (logo em `public/logo.png`, recorte de um print — pedir o original em SVG/PNG transparente). Cores dos níveis mantidas como semântica.
- Testado ponta a ponta em Postgres local (login, permissões, clique duplo, reservar/concluir/cancelar pontos, extrato).

## O que ainda NÃO existe
- Cadastro/edição de corretor, prêmio e campanha pelo painel (hoje: `user:create` e SQL/seed). Botões "Novo corretor", "Editar", "Ajuste manual de pontos" ainda não fazem nada.
- Integrações **Sienge** (vendas → pontos e nível) e **Datacrazy** (atendimentos → tabela `crm_attendances`), com importação por planilha como plano B. Falta regra de pontuação da cliente.
- Painel admin sem menu para celular. Listas do admin sem paginação (ok até alguns milhares de corretores).
- Estoque de prêmios (`rewards.stock`) não é controlado. Vencimento dos pontos: hoje o saldo soma os lançamentos não vencidos, sem a regra "primeiro a vencer é o primeiro a ser gasto"; confirmar a regra com a cliente.
- Redefinição de senha pelo usuário (hoje: a equipe recria/troca).

## Próximos passos sugeridos
1. Importação de vendas (planilha CSV no painel) → gera vendas e pontos pela regra da campanha; depois a integração direta com a API do Sienge (precisa das credenciais da cliente).
2. Cadastro de corretor, prêmio e campanha pelo painel; ajuste manual de pontos (com motivo e auditoria).
3. Datacrazy (atendimentos), comunicados na Home do portal, eventos (fase 2).

## Como rodar (Windows/PowerShell)
Primeira vez neste computador:
1. `copy .env.example .env.local` e preencher `DATABASE_URL` (connection string do Neon). `BETTER_AUTH_URL` = http://localhost:3000.
2. `npm.cmd install`
3. `npm.cmd run db:setup` (gera o BETTER_AUTH_SECRET se vazio e cria as tabelas que faltam; pode repetir sem risco)
4. `npm.cmd run user:create -- seu@email.com "Seu Nome" SuaSenha123 admin` (perfis: admin, comercial, corretor; corretor aceita creci e telefone no fim)
5. (opcional, para ver o sistema com dados de exemplo) `npm.cmd run db:seed`
6. `npm.cmd run dev` → http://localhost:3000

Dia a dia: só `npm.cmd run dev`. (`npm.cmd` evita o bloqueio de scripts do PowerShell.) Se o Neon reclamar de `channel_binding`, apagar `&channel_binding=require` da `DATABASE_URL`. Evitar deixar o projeto em pasta lenta/de rede, como Downloads em disco D:.

- **Esqueci minha senha:** `/esqueci-senha` (CPF, CRECI ou e-mail) envia um link por e-mail (Better Auth, vale 1 hora) para `/redefinir-senha`. O envio usa SMTP (`src/lib/mailer.ts`) com as variáveis `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` e `MAIL_FROM` no `.env`. Sem elas, o link só aparece no terminal do servidor.
- **Painel admin:** igual ao protótipo "Painel GA". O administrador tem o seletor "Ver como" (cookie `ga-admin-view`), que só restringe a visão; as ações continuam checando o perfil real.
