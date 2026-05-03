# Arine — CLAUDE.md
> Project intelligence file for Claude Code. Read this before touching any file.

---

## What is Arine?

Arine is a D2C product research intelligence platform. It runs an AI agent pipeline that takes a product idea or category and returns a structured canvas report — market sizing, competitor data, SEO keywords, customer complaints, supplier options, and a scored verdict (GO / WAIT / NO).

Two user paths:
- **Path A — I have an idea**: user inputs idea → 8 parallel research sub-tasks → canvas report
- **Path B — Find me a niche**: user picks category → niche discovery → user picks one → Path A runs

---

## Monorepo Structure

```
arine/                          ← git root
├── frontend/                   ← Next.js 16.2.x (deploys to Vercel)
├── backend/                    ← Bun runtime (runs on VPS via Docker)
├── prisma/                     ← shared schema, single source of truth
│   ├── schema.prisma
│   ├── migrations/
│   └── generated/client/       ← generated Prisma client (gitignored)
├── docker/
│   ├── backend.dockerfile
│   └── redis.dockerfile
├── docker-compose.yml
├── .env                        ← single env file, shared across all services
└── CLAUDE.md                   ← this file
```

Never create files outside these directories without a clear reason.

---

## Frontend (`frontend/`)

### Current Status
**⚠️ EARLY STAGE** — Frontend is a Next.js skeleton. Most features are planned but not yet built.

**What exists:**
- ✅ Next.js 16.2.4 + React 19.2.4 initialized
- ✅ Tailwind CSS v4 configured
- ✅ Supabase client setup (`lib/supabase/client.ts`, `server.ts`, `proxy.ts`)
- ✅ Supabase SSR middleware pattern (`proxy.ts` at root + `lib/supabase/proxy.ts`)
- ✅ shadcn/ui installed (1 component: `button.tsx`)
- ✅ Basic utilities (`lib/utils.ts` with `cn()` helper)
- ✅ Root layout with Geist fonts
- ✅ Starter homepage (`app/page.tsx`)

**What does NOT exist yet:**
- ❌ Auth routes (`(auth)/login`, `(auth)/signup`, auth callback)
- ❌ Dashboard routes (`(dashboard)/`, `[sessionId]/`)
- ❌ Admin panel (`(admin)/`)
- ❌ API routes (`api/research/`, `api/admin/`)
- ❌ All component directories (`shared/`, `layout/`, `chat/`, `canvas/`, `questions/`, `admin/`)
- ❌ Server Actions (`actions/` directory)
- ❌ Type definitions (`types/` directory)
- ❌ State management (`stores/` directory)
- ❌ Auth helpers (`lib/auth.ts`, `lib/errors.ts`, `lib/prisma.ts`)
- ❌ Utility functions beyond `cn()` (no `formatDate()`, `formatINR()`, etc.)

### Stack (target)
- **Next.js 16.2.4** — App Router only. No Pages Router.
- **React 19.2.4**
- **TypeScript 5.x** — strict mode ON
- **Tailwind CSS v4** — utility-first, no custom CSS unless unavoidable
- **shadcn/ui** — component library, installed via `npx shadcn@latest add`
- **Supabase Auth** — email + password, JWT via cookies (SSR-safe via `@supabase/ssr`)

### Current Directory Structure

```
frontend/
├── app/
│   ├── layout.tsx              ← root layout (Geist fonts, global styles)
│   ├── page.tsx                ← homepage (Next.js starter template)
│   ├── globals.css             ← Tailwind base + custom CSS variables
│   └── favicon.ico
├── components/
│   └── ui/
│       └── button.tsx          ← shadcn button component
├── lib/
│   ├── supabase/
│   │   ├── client.ts           ← browser Supabase client (createBrowserClient)
│   │   ├── server.ts           ← server Supabase client (async cookies)
│   │   └── proxy.ts            ← updateSession() for auth middleware
│   └── utils.ts                ← cn() helper (clsx + tailwind-merge)
├── public/                     ← static assets (SVG icons, etc.)
├── proxy.ts                    ← Supabase SSR middleware (NOT external API proxy)
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts          ← Tailwind v4 config (uses @tailwindcss/postcss)
├── postcss.config.mjs
├── eslint.config.mjs
├── components.json             ← shadcn config
├── CLAUDE.md                   ← references AGENTS.md
├── AGENTS.md                   ← "This is NOT the Next.js you know" warning
└── README.md
```

### Important: proxy.ts is for Supabase auth, NOT external APIs

```typescript
// frontend/proxy.ts — Supabase SSR middleware pattern
// This file is ONLY for updating Supabase auth sessions in Next.js 16.x
// It is NOT related to backend/lib/proxy.ts (which handles external API calls)

import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)  // refreshes Supabase JWT
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']
}
```

**Key points:**
- `proxy.ts` at frontend root = Supabase SSR auth middleware (Next.js 16.x pattern)
- `backend/lib/proxy.ts` = external API wrappers (Apify, DataForSEO, SerpAPI, IndiaMart)
- In Next.js 16.x, middleware is handled via `proxy.ts` with matcher config, NOT `middleware.ts`

### Planned Directory Structure (build this incrementally)

```
frontend/
├── app/
│   ├── (auth)/                 ← TODO: login, signup, auth callback
│   ├── (dashboard)/            ← TODO: main app (sidebar + chat + canvas)
│   │   ├── layout.tsx          ← three-panel shell
│   │   ├── page.tsx            ← redirect to last session or empty state
│   │   └── [sessionId]/
│   │       └── page.tsx
│   ├── (admin)/                ← TODO: admin panel (ADMIN role only)
│   └── api/                    ← TODO: Route Handlers (research start, message, pdf export)
├── components/
│   ├── ui/                     ← shadcn auto-generated, never edit directly
│   ├── shared/                 ← TODO: reusable (logo, avatar, sparkline, etc.)
│   ├── layout/                 ← TODO: app-shell, sidebar components
│   ├── chat/                   ← TODO: chat panel, message bubbles, streaming cursor
│   ├── canvas/                 ← TODO: canvas panel, metric cards, sections
│   ├── questions/              ← TODO: question flow + 6 question type components
│   └── admin/                  ← TODO: admin tables and forms
├── actions/                    ← TODO: Server Actions (folder, session, auth)
├── lib/
│   ├── supabase/               ← ✅ EXISTS
│   ├── prisma.ts               ← TODO: singleton Prisma client
│   ├── auth.ts                 ← TODO: getCurrentUser() helper
│   ├── errors.ts               ← TODO: ArineError class + Errors map
│   └── utils.ts                ← TODO: add formatDate(), formatINR()
├── types/                      ← TODO: all type definitions
│   ├── canvas.types.ts
│   ├── research.types.ts
│   └── api.types.ts
├── stores/                     ← TODO: Zustand stores
│   └── ui.store.ts
└── proxy.ts                    ← ✅ EXISTS (Supabase SSR auth middleware)
```

---

## Backend (`backend/`)

### Stack
- **Bun 1.x** — runtime for workers and SSE server
- **BullMQ 5.x** — job queue for research sub-tasks
- **Redis 7** — BullMQ backing store (Docker)
- **Puppeteer** — server-side PDF generation
- **Prisma** — same shared schema as frontend

### Directory Layout

```
backend/
├── workers/
│   ├── research.worker.ts      ← BullMQ main worker (orchestrates 8 sub-tasks)
│   └── subtasks/
│       ├── market-size.ts
│       ├── competitor.ts
│       ├── seo-keywords.ts
│       ├── review-mining.ts
│       ├── social-trends.ts
│       ├── supplier.ts
│       ├── cac-estimate.ts
│       └── scoring.ts          ← runs last, after all data sub-tasks settle
├── sse/
│   └── server.ts               ← Bun HTTP server, long-lived SSE connections
├── pdf/
│   └── generate.ts             ← Puppeteer PDF generation
└── lib/
    ├── prisma.ts               ← Prisma client (points to ../../prisma/schema.prisma)
    ├── proxy.ts                ← typed wrappers for Apify, DataForSEO, SerpAPI, IndiaMart
    ├── openrouter.ts           ← LLM calls via OpenRouter, reads model IDs from AdminConfig
    ├── queue.ts                ← BullMQ queue + connection setup
    └── errors.ts               ← same ArineError as frontend (copy, not shared package)
```

---

## Prisma (shared)

Schema lives at `prisma/schema.prisma`. Both `frontend` and `backend` import from `prisma/generated/client`.

### Commands (run from monorepo root `arine/`)

```bash
# After editing schema.prisma:
npx prisma migrate dev --schema=./prisma/schema.prisma --name <migration_name>

# Quick push without migration file (dev iteration only):
npx prisma db push --schema=./prisma/schema.prisma

# Regenerate client after schema change:
npx prisma generate --schema=./prisma/schema.prisma

# Visual DB browser:
npx prisma studio --schema=./prisma/schema.prisma
```

### Prisma Client Import

```typescript
// frontend/lib/prisma.ts
import { PrismaClient } from '../../prisma/generated/client'
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }
export const prisma = globalForPrisma.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// backend/lib/prisma.ts
import { PrismaClient } from '../../prisma/generated/client'
export const prisma = new PrismaClient()
```

Never use `@prisma/client` as the import path — always use the relative path to `generated/client`.

---

## Next.js 16.2.x Rules (strictly enforced)

### Async APIs — always await
```typescript
// CORRECT
import { cookies, headers } from 'next/headers'
const cookieStore = await cookies()
const headersList = await headers()

// WRONG — will throw in Next.js 16.x
const cookieStore = cookies()
```

### Server vs Client Components
- Default to **Server Components** — no `'use client'` unless needed
- Add `'use client'` only when: using hooks (`useState`, `useEffect`, etc.), event handlers, or browser APIs
- Page components (`page.tsx`) are always Server Components — fetch data with `async/await`
- Interactive UI must be isolated into small Client Components — not the entire page

### Data Fetching
- Server Components: `async/await` directly in the component or via `lib/` helpers
- Client Components: custom hooks inside `features/{feature}/hooks/` or `components/{panel}/`
- Never fetch data directly in a Client Component — always go through a hook

### Server Actions
- All mutations use Server Actions, defined in `actions/*.actions.ts`
- Always use `'use server'` directive at the top of the file
- Always return `ActionResult<T>`:
  ```typescript
  type ActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: string; code?: string }
  ```
- Never throw from a Server Action — catch and return `{ success: false, error }`
- Always call `revalidatePath()` or `revalidateTag()` after mutations

### Route Handlers (`app/api/`)
- Only for: enqueuing BullMQ jobs, streaming AI responses, triggering PDF export
- Not for: CRUD operations that can be Server Actions
- Always wrap in try/catch and return structured errors:
  ```typescript
  return NextResponse.json({ success: false, error, code }, { status })
  ```

### Metadata
- Use `generateMetadata` (async) or static `export const metadata`
- Never use `<Head>` — it does not exist in App Router

### Navigation
- Always `next/link` for internal links
- Always `next/image` for images — never raw `<img>`
- Never `window.location` for routing — use `useRouter()` from `next/navigation`

### Loading and Error States
- Route-level loading: `loading.tsx`
- Route-level errors: `error.tsx` (must be a Client Component)
- Component-level loading: `<Suspense>` with a skeleton fallback
- Never build custom per-page loaders — use the file conventions

---

## TypeScript Rules

- Strict mode is ON — no `any` unless justified with an inline comment explaining why
- Functional components only — no class components
- All component props must have explicit interfaces: `interface {ComponentName}Props`
- Named exports everywhere — except Next.js special files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `proxy.ts`)
- 2-space indentation, single quotes, no semicolons
- `const` over `let`, never `var`
- Destructure props in function parameters
- PascalCase for components, camelCase for functions/variables, SCREAMING_SNAKE_CASE for constants
- Hooks must start with `use`

---

## Component Rules

### shadcn/ui
- Install components via: `npx shadcn@latest add <component>`
- Never edit files inside `components/ui/` — they are auto-generated
- Extend shadcn components by wrapping them, not modifying them

### Question Components (`components/questions/`)
These are special — read carefully before touching.
- `question-flow.tsx` — manages the full sequence, slide animation, answer state
- `question-card.tsx` — shared card wrapper (progress label top-left, skip top-right, continue bottom-right)
- `types/slider.tsx`, `types/single.tsx`, `types/multiple.tsx`, `types/yes-no.tsx`, `types/number.tsx`, `types/text.tsx` — each is isolated, typed, self-contained
- Slide animation uses CSS keyframes only — no animation library
- `cardIn`: slide from right (40px), 340ms, `cubic-bezier(0.32, 0, 0.18, 1)`
- `cardExit`: slide to left (48px), 320ms, same easing
- Never add shared state between question type components — all state flows through `question-flow.tsx`

### Canvas Components (`components/canvas/`)
- Canvas sections render progressively as SSE events arrive
- Each section has a `subtask-skeleton.tsx` fallback shown while its sub-task is running
- Canvas data comes from `CanvasData` type — never use `any` for canvas data
- `[data-canvas-ready]` attribute must be set on the canvas root when all data is loaded (Puppeteer waits for this)

---

## State Management

| State type | Where |
|---|---|
| Server state (Server Components) | `async/await` directly |
| Server state (Client Components) | Custom hook + `useState` |
| Client global state | Zustand (`stores/ui.store.ts`) |
| Form state | React Hook Form + Zod |
| URL state (filters, pagination) | `useSearchParams` |
| Sidebar collapsed | Zustand + `localStorage` sync |

Do not put server state in Zustand. Do not put UI state in the URL.

---

## Backend Rules (Bun workers)

### BullMQ Worker
- Main worker: `backend/workers/research.worker.ts`
- Concurrency: start at `3`, increase as VPS grows
- Each sub-task: 3 retries, exponential backoff (1s → 2s → 4s)
- Sub-tasks run in parallel via `Promise.allSettled` — a failed sub-task never blocks others
- `SCORING` always runs last, after all 7 data sub-tasks settle (pass or fail)
- Job results are written to PostgreSQL — never rely on Redis for persistence
- On each sub-task complete/fail: emit SSE event via `backend/sse/server.ts`

### SSE Server
- Runs as a persistent Bun HTTP process on VPS — **not** on Vercel
- Port: `4000` (configurable via env)
- Frontend connects to `https://api.arine.so/stream/[sessionId]`
- Connections auto-close after `session_complete` or `session_failed` event
- Vercel has a 25s function timeout — SSE must never go through Vercel

### External API Calls
- All external calls go through typed proxy functions in `backend/lib/proxy.ts`
- Never call Apify, DataForSEO, SerpAPI, or IndiaMart directly from `frontend/`
- API keys live in `.env` — never hardcoded

### LLM (OpenRouter)
- All LLM calls go through `backend/lib/openrouter.ts`
- Model IDs are read from `AdminConfig` table — never hardcoded
- Use streaming (`stream: true`) for chat responses
- Use non-streaming for scoring/synthesis (need complete JSON output)

---

## Error Handling

### ArineError (both frontend and backend)
```typescript
export class ArineError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500
  ) {
    super(message)
    this.name = 'ArineError'
  }
}
```

### Rules
- Server Actions: never throw — always return `{ success: false, error, code? }`
- API Route Handlers: catch all, return `NextResponse.json({ success: false, error, code }, { status })`
- BullMQ workers: catch per sub-task — failed sub-tasks mark themselves FAILED and continue
- Client components: wrap async logic in try/catch, surface errors via shadcn Sonner toast
- Each major panel (sidebar, chat, canvas) has its own React `ErrorBoundary`
- Canvas always renders with available data — never fully blank, even if sub-tasks fail

---

## Auth Rules

### Next.js 16.x Auth Pattern (NO middleware.ts)

In Next.js 16.x, auth middleware is handled via `proxy.ts` with matcher config, NOT `middleware.ts`:

```typescript
// frontend/proxy.ts — Supabase SSR auth middleware
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']
}
```

The `proxy()` function runs on every matched request and refreshes the Supabase JWT session.

### Route Protection

Protected routes check auth in their layouts:

```typescript
// app/(dashboard)/layout.tsx
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'

export default async function DashboardLayout({ children }) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return <>{children}</>
}

// app/(admin)/layout.tsx
export default async function AdminLayout({ children }) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') redirect('/dashboard')
  return <>{children}</>
}
```

### Key Rules

- `getCurrentUser()` in `frontend/lib/auth.ts` — use this everywhere in Server Components
- Never read `session.user` directly — always go through `getCurrentUser()`
- Admin routes: check `user.role === 'ADMIN'` in layout, redirect to `/dashboard` if not
- Supabase cookies are async in Next.js 16.x — always `await cookies()`
- Do NOT create `middleware.ts` — use `proxy.ts` instead

---

## Database Rules

- Never write raw SQL — always use Prisma
- Always use `cascade` deletes for child records (already defined in schema)
- All queries that touch `userId` must verify the current user owns the resource
- `canvasData` is stored as `Json` on `ResearchSession` — type it as `CanvasData`, not `any`
- `questionAnswers` is stored as `Json` on `ResearchSession` — type it as `Record<string, QuestionAnswer>`
- Never expose `supabaseId` or raw DB IDs to the client — use the Prisma `id` (cuid)

---

## Environment Variables

Single `.env` at monorepo root. Both `frontend/` and `backend/` read from it.

```env
NEXT_PUBLIC_APP_URL=          # frontend URL (used by Puppeteer)
BACKEND_URL=                  # backend SSE + PDF server URL
NODE_ENV=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

DATABASE_URL=

OPENROUTER_API_KEY=

REDIS_HOST=
REDIS_PORT=
REDIS_PASSWORD=

APIFY_API_TOKEN=
DATAFORSEO_LOGIN=
DATAFORSEO_PASSWORD=
SERPAPI_KEY=
INDIAMART_API_KEY=

ADMIN_SECRET=
```

Never commit `.env`. Never log env vars. Never expose `SUPABASE_SERVICE_ROLE_KEY` or `OPENROUTER_API_KEY` to the client.

---

## Dev Commands

### Frontend
```bash
cd frontend
npm run dev          # Next.js dev server (localhost:3000)
npm run build        # production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run test         # Vitest + React Testing Library
```

### Backend
```bash
cd backend
bun run dev          # watch mode (workers + SSE server)
bun run workers      # BullMQ workers only
bun run sse          # SSE server only
```

### Docker (from monorepo root)
```bash
docker compose up -d          # start Redis + backend
docker compose down           # stop all
docker compose logs backend   # tail backend logs
```

### Prisma (from monorepo root)
```bash
npx prisma migrate dev --schema=./prisma/schema.prisma --name <name>
npx prisma db push --schema=./prisma/schema.prisma
npx prisma generate --schema=./prisma/schema.prisma
npx prisma studio --schema=./prisma/schema.prisma
```

Always run `typecheck` before pushing. Always run `prisma generate` after schema changes.

---

## What NOT to Do

### Frontend / Next.js
- Do not use Pages Router — App Router only
- Do not create `middleware.ts` — use `proxy.ts` for auth middleware (Next.js 16.x pattern)
- Do not edit `components/ui/` — shadcn auto-generated
- Do not use `<img>` — use `next/image`
- Do not use `<a>` for internal links — use `next/link`
- Do not use `<Head>` — use `generateMetadata`
- Do not forget `await` on `cookies()` or `headers()` — Next.js 16.x will throw
- Do not throw from Server Actions — return `ActionResult`
- Do not store server state in Zustand (use Server Components + Server Actions)
- Do not call external APIs (Apify, DataForSEO, etc.) from `frontend/` — use `backend/lib/proxy.ts`

### Backend
- Do not run SSE on Vercel — it must run on VPS (Vercel has 25s timeout)
- Do not hardcode model IDs — read from `AdminConfig` table
- Do not hardcode API keys — use `.env`

### Database / Prisma
- Do not use `@prisma/client` as import — use relative path to `generated/client`
- Do not write raw SQL — always use Prisma
- Do not expose `supabaseId` or service role keys to the client

### TypeScript
- Do not use `any` without a comment explaining why
- Do not use `var` — use `const` or `let`

---

*Arine · Phase 1 · Kai (ItsArises)*
