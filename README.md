# Conexão GA · Portal do Corretor Parceiro (Galvão Amorim)

Portal do programa de relacionamento **Conexão GA**: área do corretor parceiro (pontos, Wishlist GA, resgates, agenda, empreendimentos, ranking, comunicados e regulamento) e painel administrativo da equipe Galvão Amorim.

- **Next.js 16** (App Router) · **React 19** · **TypeScript** · **Tailwind CSS 4**
- **PostgreSQL** (testado com Neon) via `pg`
- Login por e-mail e senha com **Better Auth** (sem auto-cadastro: contas são criadas pela equipe)

---

## 1. Requisitos

- Node.js 20 ou superior (recomendado 24 LTS)
- Um banco PostgreSQL 15+ acessível pela aplicação
- (Opcional) Docker, para publicar com o `Dockerfile` e o `docker-compose.prod.yml` incluídos

## 2. Configuração

```bash
cp .env.example .env.local
```

Preencha o `.env.local`:

| Variável | O que é |
|---|---|
| `DATABASE_URL` | Connection string do PostgreSQL (`postgresql://usuario:senha@host/banco?sslmode=require`) |
| `BETTER_AUTH_SECRET` | Texto aleatório longo. Se ficar vazio, o `db:setup` gera um. Ou: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `BETTER_AUTH_URL` | Endereço público do sistema (ex.: `https://portal.seudominio.com.br`). Em desenvolvimento: `http://localhost:3000` |

O `.env.local` **nunca** deve ir para o Git (já está no `.gitignore`).

## 3. Banco de dados

```bash
npm install
npm run db:setup
```

O `db:setup` aplica, em ordem, os arquivos de `db/` (`schema.sql`, `002_auth.sql`, `003_attendances.sql`, `005_senha_provisoria.sql`, `006_cadastros.sql`). Pode rodar quantas vezes quiser: não apaga nada.

## 4. Usuários

Ninguém se cadastra sozinho. Crie o primeiro administrador e os corretores pela linha de comando:

```bash
# administrador da Galvão Amorim
npm run user:create -- admin@galvaoamorim.com.br "Nome do Admin" SenhaForte123 admin

# corretor (nasce com senha provisória e troca obrigatoriamente no primeiro acesso)
npm run user:create -- corretor@email.com "Nome do Corretor" Provisoria123 corretor 12345-PB "(83) 99999-0000"
```

Perfis: `admin` (tudo), `comercial` (equipe, sem ações sensíveis) e `corretor` (só o portal).

**Senha provisória:** todo corretor criado pelo script entra com a senha enviada pela Galvão e é levado para a tela `/trocar-senha` antes de acessar qualquer outra página.

**Primeiro acesso (cadastro do próprio corretor):** no login, o link "Primeiro acesso" abre `/primeiro-acesso`. O corretor informa nome, CPF, CRECI, e-mail, WhatsApp, imobiliária (opcional) e cria a senha; aceita o regulamento e a LGPD; e entra na hora como **Parceiro GA**. O CPF é validado e não se repete. A equipe confere o CRECI em **Admin → Cadastros de corretores** (`/admin/cadastros`), onde pode marcar "CRECI ok", desativar ou reativar o acesso (só o perfil `admin` altera).

## 5. Rodar

```bash
npm run dev      # desenvolvimento em http://localhost:3000
npm run build    # gera a versão de produção
npm run start    # sobe a versão de produção
```

### Publicar com Docker

O repositório traz `Dockerfile` e `docker-compose.prod.yml` (preparado para Traefik). Ajuste o domínio nas labels do compose, crie um `.env` ao lado com as três variáveis acima e rode:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

## 6. Estrutura

```
src/app/login            tela de login
src/app/trocar-senha     troca obrigatória da senha provisória
src/app/primeiro-acesso  cadastro do próprio corretor (entra na hora como Parceiro GA)
src/app/portal/*         área do corretor
src/app/admin/*          painel administrativo
src/components           componentes de tela (src/components/admin: telas do admin)
src/lib/auth.ts          configuração do login (Better Auth)
src/lib/session.ts       sessão e permissões (requireUser, requireStaff, requireAdmin, requireBroker)
src/lib/data.ts          dados do banco (corretores, VGV etc.)
src/lib/conexao.ts       conteúdo do Conexão GA (DEMONSTRAÇÃO, ver seção 7)
src/lib/parceiros.ts     cadastro de parceiros GA/Haus (DEMONSTRAÇÃO)
src/lib/tier.ts          categoria do corretor: Parceiro GA ou Parceiro Haus
db/                      scripts SQL do banco
scripts/                 setup do banco, criação de usuários e análises do Sienge
public/regulamento-conexao-ga.pdf   regulamento oficial (v.02)
public/wishlist/<id>.jpg            fotos dos prêmios da Wishlist GA (nome = id do item em src/lib/conexao.ts)
```

## 7. O que é demonstração e o que precisa de integração

As telas abaixo estão prontas e navegáveis, mas usam **dados de exemplo em memória** (o corretor de exemplo é "Bruno Lino"). As funções já são `async`: para integrar, troque o corpo delas por consultas ao banco, sem mudar as páginas.

| Onde | O que fazer na integração |
|---|---|
| `src/lib/conexao.ts` | Comunicados, agenda, empreendimentos, regulamento, catálogo da Wishlist, extrato, resgates e ranking → tabelas próprias |
| `src/lib/parceiros.ts` e `/admin/parceiros` | Cadastro de corretores com CPF, CRECI, WhatsApp, aniversário e **categoria** (`ga` / `haus`) → tabela de corretores |
| `src/lib/tier.ts` → `getTier()` | Hoje lê um cookie de demonstração (seletor "Ver como GA / Haus" no menu). Trocar pela categoria gravada no cadastro do corretor logado e remover o `tier-switch.tsx` e o `simulate-sale.tsx` |
| `/admin/notificacoes` | Envio por público (todos, Haus, GA, aniversariantes, lista). WhatsApp hoje por links `wa.me`; envio em massa exige a **API oficial do WhatsApp Business (Meta)** com conta verificada da Galvão |
| `src/components/conta-dados.tsx` | Dados pessoais da "Minha conta" → colunas do cadastro do corretor |
| `src/lib/tier-shared.ts` → `COMMUNITY_URL` | Link da Comunidade no WhatsApp |
| Wishlist GA (catálogo em `src/lib/conexao.ts`) | Os 30 itens já têm nome, pontos e link oficial. Para trocar ou incluir a foto de um item, salve `public/wishlist/<id>.jpg` (quadrada, de preferência 800 a 1000 px). Sem foto, o cartão mostra um ícone. Use fotos com direito de uso autorizado |
| Telas do admin com "Modo demonstração" | Gravar no banco as criações e alterações |

### Regras do programa (regulamento v.02)
- R$ 500 em vendas efetivadas = 1 ponto; ciclo de 16/12/2026 a 31/12/2027; resgate até 3 meses após o ciclo.
- Pontos creditados junto com a liberação da comissão; parcerias dividem os pontos em partes iguais; distrato antes de 10% pago não pontua.
- **Parceiro GA:** corretor que ainda não vendeu (acesso restrito). **Parceiro Haus:** após a primeira venda efetivada (acesso completo). A promoção é feita pelo admin.

### Sienge
A API pública do Sienge tem limite de **100 requisições por dia**. Não consulte o Sienge a cada acesso ao portal: faça uma sincronização agendada (1 ou 2 vezes por dia) que grava vendas e corretores no banco, e o portal lê só do banco. Os scripts em `scripts/sienge-*.mjs` documentam os endpoints usados (`/v1/sales-contracts`, `/v1/creditors/{id}`).

## 8. Segurança
- Contas só são criadas pela equipe; senha mínima de 8 caracteres; corretor troca a senha provisória no primeiro acesso.
- Cada página do portal e do admin valida a sessão e o perfil no servidor (`src/lib/session.ts`).
- Nunca versione `.env`, `.env.local` ou caches com dados pessoais.