# Self Sell - MVP Full Stack para Landing Pages de Afiliado

## Decisão de arquitetura (A vs B)

### Abordagem A: arquivos físicos HTML/CSS/JS
Não recomendada para deploy em Vercel porque runtime serverless é stateless e não preserva arquivo gerado dinamicamente entre execuções.

### Abordagem B: estrutura da landing no PostgreSQL + renderização por slug
**Escolhida**: mais compatível com Vercel, simples para MVP e escalável (versionamento, editor, analytics, A/B test).

---

## Stack implementada

- **Frontend:** Next.js (App Router) + Tailwind CSS
- **Backend:** Express + TypeScript
- **Banco:** PostgreSQL com conexão direta via `pg` (sem Prisma)
- **Auth:** JWT
- **Validação:** Zod

---

## Estrutura de pastas

```txt
.
├─ apps/
│  ├─ backend/
│  │  ├─ src/
│  │  │  ├─ config/
│  │  │  ├─ controllers/
│  │  │  ├─ db/
│  │  │  │  ├─ postgres.ts
│  │  │  │  └─ migrate.ts
│  │  │  ├─ middleware/
│  │  │  ├─ routes/
│  │  │  ├─ services/
│  │  │  ├─ utils/
│  │  │  ├─ app.ts
│  │  │  └─ server.ts
│  │  └─ package.json
│  └─ frontend/
│     ├─ src/app/
│     │  ├─ dashboard/
│     │  ├─ login/
│     │  └─ lp/[slug]/
│     └─ package.json
├─ package.json
├─ .env.example
└─ apps/frontend/.env.example
```

---

## Modelagem de banco (PostgreSQL)

### Tabelas
- `users`
- `products`
- `landing_pages`
- `cta_click_events`

### Regras
- `landing_pages.slug` é `UNIQUE` (rota única por página)
- `landing_pages.product_id` é `UNIQUE` no MVP
- conteúdo gerado salvo em JSONB (`benefits`, `sections`, `extracted_data`)

As migrations estão em `apps/backend/src/db/migrate.ts`.

---

## Fluxo do usuário

1. Usuário faz login
2. Cola link de afiliado
3. Backend extrai dados públicos do produto
4. IA/serviço gera título, subtítulo, benefícios, CTA e seções
5. Backend salva produto + landing no PostgreSQL
6. Página publicada em `/lp/:slug`
7. CTA principal aponta para o link de afiliado
8. Clique no CTA é rastreado

---

## Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Landing pages
- `POST /api/landing-pages/generate` (JWT)
- `GET /api/landing-pages/mine` (JWT)
- `GET /api/landing-pages/public/:slug`
- `POST /api/landing-pages/track-click`

### Infra
- `GET /health`

---

## Variáveis de ambiente (todas)

### Backend (`.env`)

```env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=troque-por-uma-chave-forte-com-16-ou-mais

DB_HOST=localhost
DB_PORT=5432
DB_NAME=selfsell
DB_USER=postgres
DB_PASSWORD=postgres
DB_SSL=false
DB_POOL_MAX=10
```

### Frontend (`apps/frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

---

## Rodando local

```bash
npm install
npm --workspace @selfsell/backend run db:migrate
npm run dev
```

---

## Deploy (Vercel + Postgres)

### Frontend na Vercel
- Deploy do app Next.js
- Configurar `NEXT_PUBLIC_API_URL`

### Backend
- Pode usar Render/Fly/Railway (ou Vercel Functions com adaptação serverless)
- Configurar todas as envs de banco e JWT
- Rodar migration no startup/pipeline: `npm --workspace @selfsell/backend run db:migrate`

### Banco
- PostgreSQL gerenciado (Neon/Supabase etc.)
- `DB_SSL=true` em produção, se exigido pelo provedor
