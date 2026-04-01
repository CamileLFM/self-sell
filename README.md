# Self Sell - MVP Full Stack para Landing Pages de Afiliado

## Escolha de abordagem (A vs B)

### Abordagem A: gerar arquivos HTML/CSS/JS físicos por produto
**Prós**
- Fácil de imaginar no ambiente local.
- Pode ser rápido para protótipos estáticos.

**Contras críticos para Vercel**
- Em ambientes serverless, o filesystem em runtime não é persistente.
- Escalar múltiplas instâncias gera inconsistência de arquivos.
- Deploys podem sobrescrever/invalidar páginas geradas em runtime.
- Versionamento e edição por usuário ficam complexos.

### Abordagem B (recomendada): salvar estrutura no banco e renderizar por slug
**Prós**
- Compatível com Vercel (stateless + DB persistente).
- Slug único garantido por índice no banco.
- Edição/publicação por usuário mais simples.
- Evolução natural para templates, A/B test e analytics.
- Mesmo fluxo para local e produção.

**Conclusão:** para MVP com chance real de produção na Vercel, use **Abordagem B**.

---

## Arquitetura recomendada

- **Frontend**: Next.js (App Router) + Tailwind CSS.
- **Backend**: Express + JWT + Zod.
- **Banco**: PostgreSQL.
- **ORM**: Prisma.
- **Auth**: JWT (login/register).
- **Renderização de landing pages**: rota dinâmica `/lp/[slug]` no frontend, consumindo backend.
- **Rastreamento de CTA**: evento gravado em `cta_click_events`.

### Fluxo do usuário
1. Usuário cria conta/faz login.
2. Cola link de afiliado no painel.
3. Backend extrai dados públicos do produto (MVP com stub, pronto para scraper real).
4. Serviço de geração cria copy original (título, subtítulo, benefícios, CTA e seções).
5. Sistema salva produto + landing page no banco.
6. Landing é publicada em `/lp/:slug`.
7. Botão principal usa o link de afiliado do usuário.
8. Clique no CTA principal é rastreado.

---

## Estrutura de pastas

```txt
.
├─ apps/
│  ├─ backend/
│  │  ├─ prisma/
│  │  │  └─ schema.prisma
│  │  ├─ src/
│  │  │  ├─ config/
│  │  │  ├─ controllers/
│  │  │  ├─ middleware/
│  │  │  ├─ routes/
│  │  │  ├─ services/
│  │  │  ├─ utils/
│  │  │  ├─ app.ts
│  │  │  └─ server.ts
│  │  └─ package.json
│  └─ frontend/
│     ├─ src/
│     │  ├─ app/
│     │  │  ├─ dashboard/
│     │  │  ├─ login/
│     │  │  └─ lp/[slug]/
│     │  ├─ components/
│     │  └─ lib/
│     └─ package.json
└─ package.json
```

---

## Modelagem de banco (Prisma)

- `User`: autenticação e dono das páginas.
- `Product`: dados públicos extraídos + link de afiliado.
- `LandingPage`: conteúdo gerado (JSON editável), slug único e status.
- `CtaClickEvent`: analytics de clique.

Pontos-chave:
- `LandingPage.slug` com `@unique`.
- `LandingPage.productId` com `@unique` (1 produto -> 1 landing no MVP).
- Campos `Json` (`benefits`, `sections`, `extractedData`) para flexibilidade.

---

## Endpoints (MVP)

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Landing pages
- `POST /api/landing-pages/generate` (auth)
- `GET /api/landing-pages/mine` (auth)
- `GET /api/landing-pages/public/:slug`
- `POST /api/landing-pages/track-click`

### Infra
- `GET /health`

---

## Implementação inicial já incluída

- Monorepo com workspaces (`apps/backend` e `apps/frontend`).
- Backend Express com:
  - JWT auth
  - validação Zod
  - Prisma schema completo
  - gerador de slug único
  - geração de página (stub sem plágio literal)
  - rastreamento de clique CTA
- Frontend Next.js com:
  - login
  - dashboard para gerar landing
  - rota pública dinâmica `/lp/[slug]`
  - CTA com tracking antes do redirecionamento

---

## Estratégia de deploy (Vercel + banco)

### Frontend (Vercel)
- Deploy direto do app Next.js.
- `NEXT_PUBLIC_API_URL` apontando para URL pública do backend.

### Backend (opções gratuitas/open source)
- Pode iniciar em Render/Fly.io/Railway (planos grátis variam), ou Vercel Functions (ajustando Express para serverless handler).
- `DATABASE_URL` em PostgreSQL gerenciado (Neon/Supabase/ElephantSQL alternativo).

### Banco
- PostgreSQL externo persistente.
- Executar `prisma migrate deploy` no pipeline.

### Observações para escalar
- Substituir stub de extração por worker assíncrono (fila).
- Versões de landing page (`landing_page_versions`).
- Editor visual e publicação por status.
- Cache por slug e ISR no frontend.

---

## Como rodar local

1. Configure variáveis no backend:

```env
# apps/backend/.env
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/selfsell
JWT_SECRET=uma-chave-muito-segura-com-16-ou-mais
FRONTEND_URL=http://localhost:3000
```

2. Configure frontend:

```env
# apps/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:4000
```

3. Instale dependências e rode:

```bash
npm install
npm --workspace @selfsell/backend run prisma:generate
npm run dev
```

