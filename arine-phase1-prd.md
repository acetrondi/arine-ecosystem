# Arine — Phase 1 PRD
**Product Research Intelligence Platform**
---

## Changelog (v0.1 → v0.2)

- Next.js version corrected to `16.2.x` throughout
- SSE moved off Vercel → runs on VPS backend only
- Folder structure updated to monorepo (`arine/frontend` + `arine/backend`)
- Workers and Prisma correctly placed in monorepo
- Section 19 added: Question Components Spec
- Scalability notes updated (SSE + Vercel split clarified)
- Milestone checklist updated to reflect monorepo setup

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Prerequisites & Environment Setup](#2-prerequisites--environment-setup)
3. [Tech Stack](#3-tech-stack)
4. [Monorepo Structure](#4-monorepo-structure)
5. [System Architecture](#5-system-architecture)
6. [Database Schema (Prisma)](#6-database-schema-prisma)
7. [Authentication](#7-authentication)
8. [User Flows](#8-user-flows)
9. [Feature Breakdown — Phase 1](#9-feature-breakdown--phase-1)
10. [Agent Pipeline](#10-agent-pipeline)
11. [API Routes & Server Actions](#11-api-routes--server-actions)
12. [Frontend Structure](#12-frontend-structure)
13. [Component Architecture](#13-component-architecture)
14. [Admin Panel](#14-admin-panel)
15. [PDF Export](#15-pdf-export)
16. [Error Handling Strategy](#16-error-handling-strategy)
17. [Scalability Notes](#17-scalability-notes)
18. [Phase 1 Milestone Checklist](#18-phase-1-milestone-checklist)
19. [Question Components Spec](#19-question-components-spec)

---

## 1. Product Overview

Arine is a D2C product research intelligence platform. It helps founders, sellers, and indie entrepreneurs decide *what to sell* and *whether to sell it* — backed by real market data, competitor analysis, keyword research, and AI-synthesized scoring.

### Two Research Paths

| Path | Trigger | Output |
|---|---|---|
| **A — I have an idea** | User submits a product idea | Market sizing, competitor analysis, SEO data, complaints, suppliers, score, canvas report |
| **B — Find me a niche** | User selects a category | 8–10 niches discovered, top 3 surfaced, user picks one, then full Path A runs |

### Core Canvas Output (5 metric cards)

- Demand Score (0–100)
- Competition Score (0–100)
- Gap Opportunity (0–100)
- Execution Score (0–100)
- Final Verdict (GO / WAIT / NO)

---

## 2. Prerequisites & Environment Setup

### Accounts to Create (in order)

| Service | Purpose | Free Tier? |
|---|---|---|
| **Supabase** | Auth + PostgreSQL (cloud, dev) | Yes |
| **OpenRouter** | LLM API (Gemini, GPT routing) | Pay-per-use |
| **Apify** | Amazon/Meesho/Instagram/Reddit scrapers | $5/mo starter |
| **DataForSEO** | Keywords, CPC, CAC estimation | Pay-per-use |
| **SerpAPI** | Google Trends data | 100 free searches/mo |
| **IndiaMart API** | Supplier search | Free (apply for key) |
| **Puppeteer / Chrome** | Server-side PDF export | Self-hosted on VPS |

> **Note:** Apply for IndiaMart API access early — approval is manual and can take several days.

### VPS Requirements (Fresh Server — dedicated to Arine)

```bash
# Minimum specs
RAM: 4GB
CPU: 2 vCPU
Storage: 40GB SSD
OS: Ubuntu 22.04 LTS

# Install on VPS
Docker + Docker Compose v2
Node.js 20+ (via nvm)
Bun 1.x
Redis (via Docker)
Chromium (for Puppeteer PDF)
```

### Environment Variables (single `.env` at monorepo root)

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
BACKEND_URL=http://localhost:4000
NODE_ENV=development

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Database (Prisma — shared)
DATABASE_URL=postgresql://...

# OpenRouter
OPENROUTER_API_KEY=

# Redis (BullMQ)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Apify
APIFY_API_TOKEN=

# DataForSEO
DATAFORSEO_LOGIN=
DATAFORSEO_PASSWORD=

# SerpAPI
SERPAPI_KEY=

# IndiaMart
INDIAMART_API_KEY=

# Admin
ADMIN_SECRET=your_strong_secret_here
```

---

## 3. Tech Stack

| Layer | Technology | Version | Why |
|---|---|---|---|
| Frontend Framework | Next.js | **16.2.x** | App Router, Server Actions, RSC, streaming |
| UI Components | shadcn/ui | latest | Fast, accessible, DRY |
| Styling | Tailwind CSS | v4 | Utility-first, fast iteration |
| Auth | Supabase Auth | latest | Email + password, JWT, free |
| ORM | Prisma | 6.x | Schema-first, Claude Code auto-migrate |
| Database | PostgreSQL via Supabase | cloud | Reliable, scalable |
| Backend Runtime | Bun | 1.x | Fast, Node-compatible, worker process |
| Job Queue | BullMQ | 5.x | Parallel agent sub-tasks with retry |
| Queue Store | Redis | 7.x | BullMQ dependency, self-hosted |
| LLM | OpenRouter | — | Model-agnostic, admin-configurable |
| Web Scraping | Apify | — | Managed, reliable scrapers |
| SEO Data | DataForSEO | — | Keyword volume, CPC, difficulty |
| Trends | SerpAPI | — | Google Trends sparklines |
| PDF | Puppeteer | latest | Server-side canvas → PDF |
| File Storage | Supabase Storage | — | PDF exports, canvas snapshots |
| Real-time | SSE (on VPS backend) | — | Live canvas updates, not Vercel |
| Deployment (dev) | VPS + Docker Compose | — | Self-hosted, full control |
| Deployment (prod) | Vercel (frontend) + VPS (backend) | — | Split by concern |

### Next.js 16.2.x Specific Notes

- App Router is the only supported router — no Pages Router
- Server Actions use `'use server'` directive, called directly from components
- `next/headers` is async in 16.x — always `await cookies()`, `await headers()`
- Streaming: use `ReadableStream` with `Response` in API routes
- `generateMetadata` is async by default
- `use cache` directive available for fine-grained caching (replaces `revalidate`)

---

## 4. Monorepo Structure

```
arine/                          ← git root
├── frontend/                   ← Next.js 16.2.x (deploys to Vercel)
│   ├── app/
│   ├── components/
│   ├── actions/
│   ├── lib/
│   ├── types/
│   ├── middleware.ts
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── components.json         ← shadcn config
│   └── package.json
│
├── backend/                    ← Bun/Node.js (runs on VPS via Docker)
│   ├── workers/
│   │   ├── research.worker.ts  ← BullMQ main worker
│   │   └── subtasks/
│   │       ├── market-size.ts
│   │       ├── competitor.ts
│   │       ├── seo-keywords.ts
│   │       ├── review-mining.ts
│   │       ├── social-trends.ts
│   │       ├── supplier.ts
│   │       ├── cac-estimate.ts
│   │       └── scoring.ts
│   ├── sse/
│   │   └── server.ts           ← SSE server (Bun HTTP, long-lived)
│   ├── pdf/
│   │   └── generate.ts         ← Puppeteer PDF generation
│   ├── lib/
│   │   ├── prisma.ts           ← Prisma client (points to shared schema)
│   │   ├── proxy.ts            ← Apify, DataForSEO, SerpAPI, IndiaMart
│   │   ├── openrouter.ts       ← LLM calls via OpenRouter
│   │   └── errors.ts
│   └── package.json
│
├── prisma/                     ← shared, single source of truth
│   ├── schema.prisma
│   └── migrations/
│
├── docker/
│   ├── backend.dockerfile
│   └── redis.dockerfile
│
├── docker-compose.yml          ← Redis + backend worker + SSE server
├── .env                        ← single env file, shared across all services
├── .gitignore
└── README.md
```

### How Prisma is Shared

Both `frontend` and `backend` import the Prisma client generated from the shared schema:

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

Run from monorepo root:

```bash
# Generate client (run once after schema change)
cd arine && npx prisma generate --schema=./prisma/schema.prisma

# Migrate (creates SQL migration + applies it)
npx prisma migrate dev --schema=./prisma/schema.prisma --name <migration_name>

# Quick push without migration file (dev iteration)
npx prisma db push --schema=./prisma/schema.prisma

# Visual DB browser
npx prisma studio --schema=./prisma/schema.prisma
```

### Docker Compose (local dev)

```yaml
# docker-compose.yml
services:
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --requirepass ${REDIS_PASSWORD}

  backend:
    build:
      context: .
      dockerfile: docker/backend.dockerfile
    volumes:
      - ./backend:/app/backend
      - ./prisma:/app/prisma
    env_file: .env
    ports:
      - "4000:4000"    # SSE server port
    depends_on:
      - redis
    restart: unless-stopped

volumes:
  redis_data:

# frontend runs via `bun dev` or `next dev` locally
# no Docker needed for frontend in dev
```

---

## 5. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              FRONTEND — Next.js 16.2.x                      │
│              (localhost:3000 dev / Vercel prod)             │
│                                                             │
│  ┌──────────┐  ┌────────────────┐  ┌──────────────────┐    │
│  │ Sidebar  │  │  Chat Panel    │  │  Canvas Panel    │    │
│  │(folders/ │  │(streaming AI   │  │(structured       │    │
│  │sessions) │  │ responses +    │  │ report, live     │    │
│  │          │  │ question cards)│  │ updates via SSE) │    │
│  └──────────┘  └────────────────┘  └──────────────────┘    │
│                        │                    │               │
│               Server Actions           SSE Client          │
│               API Routes               (connects to VPS)   │
└────────────────────────┼────────────────────┼───────────────┘
                         │                    │
          ┌──────────────▼──────┐    ┌────────▼────────────┐
          │  Supabase (cloud)   │    │  BACKEND (VPS)      │
          │  PostgreSQL + Auth  │    │  localhost:4000      │
          │  + Storage          │    │                     │
          └──────────────┬──────┘    │  ┌───────────────┐  │
                         │           │  │ SSE Server    │  │
                         │           │  │ (Bun HTTP)    │  │
                         │           │  └───────────────┘  │
                         │           │                     │
                         │           │  ┌───────────────┐  │
                         │           │  │ BullMQ Worker │  │
                         │           │  │ (8 sub-tasks) │  │
                         │           │  └───────┬───────┘  │
                         │           │          │          │
                         │           │  ┌───────▼───────┐  │
                         │           │  │ Redis (Docker)│  │
                         │           │  └───────────────┘  │
                         │           │                     │
                         │           │  ┌───────────────┐  │
                         │           │  │ Puppeteer PDF │  │
                         │           │  └───────────────┘  │
                         │           └──────────┬──────────┘
                         │                      │
                         └──────────────────────┘
                              Shared PostgreSQL DB
                         (backend reads/writes directly)
```

### Key Architecture Decisions

**SSE lives on VPS, not Vercel.**
Vercel serverless functions have a 25-second execution timeout. Research jobs can take up to 90 seconds. SSE connections must stay open for the full job duration. Solution: the SSE server runs as a persistent Bun HTTP process on VPS (`backend/sse/server.ts`). The frontend opens an SSE connection directly to `https://api.arine.so/stream/[sessionId]`.

**Workers write directly to PostgreSQL.**
No round-trip through the Next.js frontend. Workers import the shared Prisma client and write results directly to the database. The frontend reads from the same database.

**Frontend enqueues jobs via API route.**
`POST /api/research/start` in Next.js creates the session in DB and pushes a job to Redis/BullMQ. The backend worker picks it up immediately.

### Request Flow (Path A — I have an idea)

```
User submits idea + answers question cards
→ POST /api/research/start (Next.js API route)
→ Creates ResearchSession in DB
→ Pushes job to Redis queue
→ Returns { sessionId } to frontend
→ Frontend redirects to /dashboard/[sessionId]
→ Frontend opens SSE to https://api.arine.so/stream/[sessionId]
→ BullMQ worker picks up job, runs 7 data sub-tasks in parallel
→ Each sub-task: updates DB + emits SSE event to frontend
→ Canvas panel updates incrementally as events arrive
→ After all 7 complete: SCORING sub-task runs
→ Final canvasData saved to DB
→ SSE emits session_complete → frontend closes SSE connection
→ Canvas auto-saves snapshot
→ "saved X ago" appears in UI
```

---

## 6. Database Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
  output   = "./generated/client"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  supabaseId    String    @unique
  email         String    @unique
  name          String?
  role          UserRole  @default(USER)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  folders       Folder[]
  sessions      ResearchSession[]

  @@index([supabaseId])
}

enum UserRole {
  USER
  ADMIN
}

// ─────────────────────────────────────────────
// FOLDERS
// ─────────────────────────────────────────────

model Folder {
  id          String    @id @default(cuid())
  name        String
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  isAutoNamed Boolean   @default(false)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  sessions    ResearchSession[]

  @@index([userId])
}

// ─────────────────────────────────────────────
// RESEARCH SESSIONS
// ─────────────────────────────────────────────

model ResearchSession {
  id            String          @id @default(cuid())
  title         String
  userId        String
  user          User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  folderId      String?
  folder        Folder?         @relation(fields: [folderId], references: [id], onDelete: SetNull)
  path          ResearchPath
  status        SessionStatus   @default(PENDING)
  budget        Int?
  category      String?
  location      String?
  canvasData    Json?
  canvasVersion Int             @default(0)
  jobId         String?
  questionAnswers Json?         // stores answers from question cards
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  messages      Message[]
  subTasks      SubTask[]
  canvasSnaps   CanvasSnapshot[]

  @@index([userId])
  @@index([folderId])
  @@index([status])
}

enum ResearchPath {
  IDEA
  NICHE
}

enum SessionStatus {
  PENDING
  QUESTIONING  // question cards being answered
  RUNNING      // job in progress
  COMPLETED
  FAILED
}

// ─────────────────────────────────────────────
// MESSAGES (Chat)
// ─────────────────────────────────────────────

model Message {
  id          String      @id @default(cuid())
  sessionId   String
  session     ResearchSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  role        MessageRole
  content     String      @db.Text
  metadata    Json?       // for question card messages: { type: 'question', questionId: '...' }
  createdAt   DateTime    @default(now())

  @@index([sessionId])
  @@index([createdAt])
}

enum MessageRole {
  USER
  ASSISTANT
}

// ─────────────────────────────────────────────
// SUB TASKS
// ─────────────────────────────────────────────

model SubTask {
  id          String        @id @default(cuid())
  sessionId   String
  session     ResearchSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  taskType    SubTaskType
  status      SubTaskStatus @default(PENDING)
  result      Json?
  error       String?
  startedAt   DateTime?
  completedAt DateTime?
  createdAt   DateTime      @default(now())

  @@index([sessionId])
  @@index([taskType])
}

enum SubTaskType {
  MARKET_SIZE
  COMPETITOR_SCRAPE
  SEO_KEYWORDS
  REVIEW_MINING
  SOCIAL_TRENDS
  SUPPLIER_SEARCH
  CAC_ESTIMATE
  SCORING
}

enum SubTaskStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
}

// ─────────────────────────────────────────────
// CANVAS SNAPSHOTS
// ─────────────────────────────────────────────

model CanvasSnapshot {
  id          String          @id @default(cuid())
  sessionId   String
  session     ResearchSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  version     Int
  data        Json
  storagePath String?
  createdAt   DateTime        @default(now())

  @@index([sessionId])
}

// ─────────────────────────────────────────────
// ADMIN CONFIG
// ─────────────────────────────────────────────

model AdminConfig {
  id        String   @id @default(cuid())
  key       String   @unique
  value     String
  label     String?
  updatedAt DateTime @updatedAt
  updatedBy String?
}
```

---

## 7. Authentication

### Strategy

- **Provider**: Supabase Auth (email + password)
- **Session**: Supabase JWT stored in cookies (SSR-safe via `@supabase/ssr`)
- **Middleware**: Next.js 16.x middleware validates + refreshes session on every protected route
- **User sync**: On first login, a `User` record is upserted in Prisma
- **shadcn block**: `login-03` for both login and signup pages

### Important: Next.js 16.x Async APIs

```typescript
// CORRECT in Next.js 16.x — cookies() is async
import { cookies } from 'next/headers'

export async function createServerClient() {
  const cookieStore = await cookies() // must await
  return createSupabaseServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}
```

### Middleware

```typescript
// frontend/middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const isProtected = request.nextUrl.pathname.startsWith('/dashboard') ||
                      request.nextUrl.pathname.startsWith('/admin')
  const isAuthPage = request.nextUrl.pathname.startsWith('/login') ||
                     request.nextUrl.pathname.startsWith('/signup')

  if (isProtected && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  if (isAuthPage && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/login', '/signup']
}
```

### User Sync on Auth Callback

```typescript
// frontend/app/(auth)/auth/callback/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.exchangeCodeForSession(code)

    if (user) {
      await prisma.user.upsert({
        where: { supabaseId: user.id },
        update: { email: user.email! },
        create: {
          supabaseId: user.id,
          email: user.email!,
        },
      })
    }
  }

  return NextResponse.redirect(`${origin}/dashboard`)
}
```

---

## 8. User Flows

### Flow A — New User

```
/signup → email + password → email verification → /dashboard (empty state)
```

### Flow B — Returning User

```
/login → /dashboard → existing sessions in sidebar
```

### Flow C — Start Research (Path A)

```
Click "+ New research"
→ Modal: "I have an idea" selected
→ User types idea (e.g. "premium saffron gift boxes")
→ Session created → redirect to /dashboard/[sessionId]
→ Arine sends first message acknowledging the idea
→ Arine renders question cards (Q 1 of N) in chat
→ User answers each card (slide animation between questions)
→ After last card → POST /api/research/start with all answers
→ Job enqueued → canvas SSE opens
→ Canvas builds in real-time
```

### Flow D — Start Research (Path B)

```
Click "+ New research"
→ Modal: "Find me a niche" selected
→ User picks category (dropdown)
→ Agent runs niche discovery
→ 3 niche suggestion cards appear in chat
→ User clicks one → full Path A pipeline runs
```

---

## 9. Feature Breakdown — Phase 1

### 9.1 Three-Panel Layout

```
┌──────────────┬──────────────────────┬────────────────────────┐
│  Sidebar     │    Chat Panel        │     Canvas Panel       │
│  240px       │    400px fixed       │     flex-1             │
│  collapsible │                      │     scrollable         │
└──────────────┴──────────────────────┴────────────────────────┘
```

- Sidebar collapses to 0px via toggle button always visible at left edge
- Sidebar state persisted in `localStorage` (no DB roundtrip)
- Canvas panel hidden on mobile → accessible via bottom tab toggle
- All three panels are independent scroll contexts

### 9.2 Sidebar

- Logo + version badge (v0.4 style from design)
- `+ New research` button (black, full-width)
- `FOLDERS` section label + `+` icon to create folder
- Folder items: collapsible, show session count badge
- Session items: title (truncated) + status dot + `R` badge for running
- Bottom: user avatar circle + name + role + settings gear

### 9.3 Chat Panel

- Session title (editable inline on click)
- Context banner: "Continuing from [date] — budget [X], category [Y]" + `edit` link
- Message thread: user bubbles (dark, right-aligned) + Arine bubbles (left, plain text)
- Arine messages: support `**bold**`, inline metrics, bullet lists rendered as HTML
- Question cards render inline as interactive components (see Section 19)
- Streaming responses: token-by-token via `ReadableStream`
- Input bar: text field + mic icon (placeholder) + attachment icon (placeholder) + send button
- Placeholder text: "Reply to Arine, or ask something new..."

### 9.4 Canvas Panel

- Header: `CANVAS` label + session title + `live mode` / `mock mode` toggle + `Export PDF` + `Share` (placeholder)
- 4-stage progress bar: `01 Understanding` · `02 Researching` · `03 Analyzing` · `04 Reporting`
- Metric cards row: 5 cards (Demand, Competition, Gap Opportunity, Execution, Final Verdict)
- Each metric card: label, score (large), trend sparkline, descriptor text
- Sections (appear progressively): Market Overview, Search Interest chart, Market Size, Competitor Table, SEO Keywords, Customer Complaints, Supplier Shortlist, Product Ideas
- Auto-save: "saved X ago" indicator in panel header, saves on every sub-task completion
- Empty state: dashed circle with `?` icon + italic headline "A few quick answers, then we research."

### 9.5 Mock Mode

- Toggle in canvas header
- When ON: canvas renders from hardcoded seed data file (`lib/mock/canvas-seed.ts`)
- No API calls made in mock mode
- `MOCK` badge shown in header when active
- Useful for UI development, demos, design reviews

---

## 10. Agent Pipeline

### BullMQ Job Definition

```typescript
// backend/workers/research.worker.ts

interface ResearchJobData {
  sessionId: string
  userId: string
  path: 'IDEA' | 'NICHE'
  idea?: string
  category?: string
  budget?: number
  location?: string
  questionAnswers?: Record<string, unknown>
}
```

### 8 Sub-Tasks

| Sub-task | Tool | Output |
|---|---|---|
| `MARKET_SIZE` | Web search + LLM synthesis | TAM, SAM, CAGR, India market size |
| `COMPETITOR_SCRAPE` | Apify (Amazon, Myntra, Shopify) | Top 5 competitors, price range, ratings |
| `SEO_KEYWORDS` | DataForSEO | Top 10 keywords, volume, CPC, difficulty |
| `REVIEW_MINING` | Apify (Amazon reviews) | Top 5 customer pain points |
| `SOCIAL_TRENDS` | Apify (Instagram/YouTube/Reddit) | Trending content angles, hashtags |
| `SUPPLIER_SEARCH` | IndiaMart API / Apify | Top 3 suppliers, MOQ, price |
| `CAC_ESTIMATE` | DataForSEO + LLM | Google/Meta/Organic CAC estimate |
| `SCORING` | LLM via OpenRouter (runs last) | 4 scores + final verdict + key takeaways |

### Orchestration Logic

```typescript
// Pseudo-code for job processor
async function processResearchJob(job: Job<ResearchJobData>) {
  const { sessionId } = job.data

  // Mark session as RUNNING
  await prisma.researchSession.update({
    where: { id: sessionId },
    data: { status: 'RUNNING' }
  })

  // Run 7 data sub-tasks in parallel
  const results = await Promise.allSettled([
    runSubTask(sessionId, 'MARKET_SIZE', job.data),
    runSubTask(sessionId, 'COMPETITOR_SCRAPE', job.data),
    runSubTask(sessionId, 'SEO_KEYWORDS', job.data),
    runSubTask(sessionId, 'REVIEW_MINING', job.data),
    runSubTask(sessionId, 'SOCIAL_TRENDS', job.data),
    runSubTask(sessionId, 'SUPPLIER_SEARCH', job.data),
    runSubTask(sessionId, 'CAC_ESTIMATE', job.data),
  ])

  // Each sub-task emits SSE event on completion/failure
  // Even failed sub-tasks don't block scoring

  // Run scoring with all available results
  const scoringResult = await runSubTask(sessionId, 'SCORING', {
    ...job.data,
    collectedData: results
  })

  // Save final canvas data
  await prisma.researchSession.update({
    where: { id: sessionId },
    data: {
      status: scoringResult ? 'COMPLETED' : 'FAILED',
      canvasData: buildCanvasData(results, scoringResult),
      canvasVersion: { increment: 1 }
    }
  })

  // Emit final SSE event
  sseEmit(sessionId, 'session_complete', { canvasData })
}
```

### SSE Event Types (emitted from VPS backend)

```typescript
type SSEEvent =
  | { type: 'subtask_start';    taskType: SubTaskType; sessionId: string }
  | { type: 'subtask_complete'; taskType: SubTaskType; result: unknown; sessionId: string }
  | { type: 'subtask_failed';   taskType: SubTaskType; error: string; sessionId: string }
  | { type: 'session_complete'; canvasData: CanvasData; sessionId: string }
  | { type: 'session_failed';   error: string; sessionId: string }
```

### Target Performance

- Total job time: **< 90 seconds**
- 7 data sub-tasks run in parallel
- Scoring runs after all data sub-tasks settle
- Canvas updates incrementally — never fully blank during processing

---

## 11. API Routes & Server Actions

### Next.js API Routes (frontend — simple operations)

```
POST  /api/research/start           → create session in DB, push job to Redis
POST  /api/research/[id]/message    → send chat message, stream AI reply back
GET   /api/research/[id]/canvas     → get latest canvasData from DB
POST  /api/research/[id]/export-pdf → trigger PDF generation on VPS, return signed URL
GET   /api/admin/config             → list all AdminConfig entries
POST  /api/admin/config             → upsert a config key
GET   /api/admin/users              → list users (paginated)
PATCH /api/admin/users/[id]         → update user role
```

### VPS Backend Endpoints (Bun HTTP server)

```
GET  /stream/[sessionId]            → SSE stream (long-lived, stays open during job)
POST /pdf/[sessionId]               → internal PDF trigger (called by Next.js API route)
GET  /health                        → health check
```

### Server Actions (frontend — DB mutations)

```typescript
// frontend/actions/folder.actions.ts
'use server'
createFolder(name: string): Promise<ActionResult<Folder>>
renameFolder(id: string, name: string): Promise<ActionResult<Folder>>
deleteFolder(id: string): Promise<ActionResult<void>>
moveSessionToFolder(sessionId: string, folderId: string | null): Promise<ActionResult<void>>

// frontend/actions/session.actions.ts
'use server'
renameSession(id: string, title: string): Promise<ActionResult<ResearchSession>>
deleteSession(id: string): Promise<ActionResult<void>>
updateContextBanner(id: string, data: ContextBannerData): Promise<ActionResult<void>>
saveQuestionAnswer(sessionId: string, questionId: string, answer: unknown): Promise<ActionResult<void>>

// frontend/actions/auth.actions.ts
'use server'
signUp(email: string, password: string): Promise<ActionResult<void>>
signIn(email: string, password: string): Promise<ActionResult<void>>
signOut(): Promise<ActionResult<void>>
```

### ActionResult Pattern (used by all Server Actions)

```typescript
// frontend/types/api.types.ts
export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string }
```

### Proxy Pattern (backend only)

```typescript
// backend/lib/proxy.ts
// All external API calls (Apify, DataForSEO, SerpAPI, IndiaMart)
// go through typed wrapper functions — never called from frontend

export async function proxyApify<T>(actorId: string, input: object): Promise<T>
export async function proxyDataForSEO<T>(endpoint: string, body: object): Promise<T>
export async function proxySerpAPI<T>(params: Record<string, string>): Promise<T>
export async function proxyIndiaMart<T>(query: string): Promise<T>
```

---

## 12. Frontend Structure

### Route Groups

```
frontend/app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx              ← shadcn login-03
│   ├── signup/
│   │   └── page.tsx              ← signup variant of login-03
│   └── auth/
│       └── callback/
│           └── route.ts          ← Supabase code exchange + user sync
│
├── (dashboard)/
│   ├── layout.tsx                ← three-panel shell
│   ├── page.tsx                  ← redirect to last session or empty state
│   └── [sessionId]/
│       └── page.tsx              ← chat + canvas for a session
│
├── (admin)/
│   ├── layout.tsx                ← admin shell, role check
│   ├── page.tsx                  ← admin dashboard overview
│   ├── users/
│   │   └── page.tsx
│   └── config/
│       └── page.tsx
│
└── api/
    ├── research/
    │   ├── start/
    │   │   └── route.ts
    │   └── [id]/
    │       ├── message/route.ts
    │       ├── canvas/route.ts
    │       └── export-pdf/route.ts
    └── admin/
        ├── config/route.ts
        └── users/
            ├── route.ts
            └── [id]/route.ts
```

---

## 13. Component Architecture

### Principles

- **DRY**: all shared UI in `/components/shared`, shadcn in `/components/ui`
- **Server Components by default**: add `'use client'` only when hooks or events are needed
- **Typed props**: every component has a TypeScript `interface` or `type` for its props
- **Composition**: prefer small focused components composed together over large monoliths
- **Isolated**: each component file is self-contained (styles via Tailwind, no global CSS leakage)

### Component Tree

```
frontend/components/
├── ui/                             ← shadcn/ui (never edit directly)
│
├── shared/
│   ├── logo.tsx
│   ├── user-avatar.tsx
│   ├── status-dot.tsx              ← pulsing orange (running) / solid green (done)
│   ├── sparkline.tsx               ← mini recharts trend line
│   ├── score-card.tsx              ← metric card (score + sparkline + label)
│   ├── stage-progress.tsx          ← 4-stage horizontal progress bar
│   └── empty-state.tsx             ← empty dashboard / no sessions
│
├── layout/
│   ├── app-shell.tsx               ← three-panel wrapper
│   └── sidebar/
│       ├── sidebar.tsx             ← collapsible root
│       ├── sidebar-header.tsx      ← logo + version
│       ├── folder-list.tsx
│       ├── folder-item.tsx         ← collapsible with session children
│       ├── session-item.tsx        ← title + status dot + badge
│       └── sidebar-footer.tsx      ← avatar + name + settings
│
├── chat/
│   ├── chat-panel.tsx
│   ├── message-list.tsx
│   ├── message-bubble.tsx          ← USER | ASSISTANT variant
│   ├── context-banner.tsx          ← "Continuing from..." editable
│   ├── chat-input.tsx
│   └── streaming-cursor.tsx        ← blinking cursor during streaming
│
├── canvas/
│   ├── canvas-panel.tsx
│   ├── canvas-header.tsx           ← title, mode toggle, export, share
│   ├── metric-cards-row.tsx
│   ├── metric-card.tsx
│   ├── verdict-card.tsx            ← GO/WAIT/NO with color
│   ├── canvas-section.tsx          ← wrapper for each data section
│   ├── market-overview.tsx
│   ├── competitor-table.tsx
│   ├── keyword-table.tsx
│   ├── complaint-list.tsx
│   ├── supplier-list.tsx
│   ├── product-ideas.tsx
│   └── subtask-skeleton.tsx        ← loading skeleton per section
│
├── questions/                      ← see Section 19
│   ├── question-card.tsx           ← wrapper card (progress, skip, continue)
│   ├── question-flow.tsx           ← manages sequence + slide animation
│   └── types/
│       ├── slider.tsx
│       ├── single.tsx
│       ├── multiple.tsx
│       ├── yes-no.tsx
│       ├── number.tsx
│       └── text.tsx
│
└── admin/
    ├── config-table.tsx
    ├── user-table.tsx
    └── model-config-form.tsx
```

---

## 14. Admin Panel

**Route**: `/admin` — protected, `UserRole.ADMIN` only

### Pages

#### `/admin` — Overview Dashboard
- Total users, sessions today/this week
- Average job completion time (from SubTask timestamps)
- Failed job count
- Recent session activity feed

#### `/admin/config` — System Configuration

| Key | Label | Example Value |
|---|---|---|
| `model.chat` | Chat model ID | `google/gemini-flash-1.5` |
| `model.scoring` | Scoring model ID | `openai/gpt-4.5` |
| `model.niche_discovery` | Niche discovery model ID | `google/gemini-flash-1.5` |
| `model.synthesis` | Final synthesis model ID | `openai/gpt-4.5` |
| `rate_limit.daily_sessions` | Max sessions per user per day | `5` |
| `rate_limit.admin_bypass` | Admins bypass rate limit | `true` |
| `feature.mock_mode` | Allow mock mode toggle | `true` |
| `feature.pdf_export` | Enable PDF export | `true` |
| `apify.amazon_actor_id` | Amazon scraper actor ID | `abc123` |
| `apify.meesho_actor_id` | Meesho scraper actor ID | `def456` |

#### `/admin/users` — User Management
- Table: email, name, role, session count, joined date
- Actions: promote to ADMIN, disable account (soft)

### Admin Role Check (in layout)

```typescript
// frontend/app/(admin)/layout.tsx
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') redirect('/dashboard')
  return <>{children}</>
}
```

---

## 15. PDF Export

### Flow

```
User clicks "Export PDF"
→ POST /api/research/[id]/export-pdf (Next.js)
→ Next.js calls POST https://api.arine.so/pdf/[sessionId] (VPS backend)
→ Backend fetches canvasData from DB
→ Puppeteer opens headless Chrome on VPS
→ Navigates to /dashboard/[sessionId]?print=true
→ print=true param: hides sidebar, chat, buttons — canvas only
→ Waits for [data-canvas-ready] attribute
→ Generates A4 PDF with print CSS
→ PDF uploaded to Supabase Storage
→ Signed URL (1 hour expiry) returned to Next.js → to client
→ Browser triggers download
```

### Implementation

```typescript
// backend/pdf/generate.ts
import puppeteer from 'puppeteer'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function generateCanvasPDF(sessionId: string): Promise<string> {
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    executablePath: process.env.CHROMIUM_PATH || undefined,
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1200, height: 900 })
    await page.goto(
      `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/${sessionId}?print=true`,
      { waitUntil: 'networkidle0', timeout: 30000 }
    )
    await page.waitForSelector('[data-canvas-ready]', { timeout: 15000 })

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' },
    })

    const storagePath = `exports/${sessionId}/canvas-${Date.now()}.pdf`
    await supabase.storage.from('exports').upload(storagePath, pdf, {
      contentType: 'application/pdf',
      upsert: true,
    })

    const { data } = await supabase.storage
      .from('exports')
      .createSignedUrl(storagePath, 3600)

    return data!.signedUrl
  } finally {
    await browser.close()
  }
}
```

---

## 16. Error Handling Strategy

### Layer 1 — Shared Error Types

```typescript
// frontend/lib/errors.ts (and backend/lib/errors.ts — same file, copy)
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

export const Errors = {
  UNAUTHORIZED:        new ArineError('UNAUTHORIZED', 'Not authenticated', 401),
  FORBIDDEN:           new ArineError('FORBIDDEN', 'Insufficient permissions', 403),
  SESSION_NOT_FOUND:   new ArineError('SESSION_NOT_FOUND', 'Research session not found', 404),
  RATE_LIMITED:        new ArineError('RATE_LIMITED', 'Daily session limit reached', 429),
  JOB_FAILED:          new ArineError('JOB_FAILED', 'Research job failed', 500),
  EXTERNAL_API_FAILED: new ArineError('EXTERNAL_API_FAILED', 'External data source failed', 502),
}
```

### Layer 2 — API Routes

```typescript
// Every API route wraps handler in try/catch
export async function POST(request: NextRequest) {
  try {
    // ... handler logic
    return NextResponse.json({ success: true, data })
  } catch (error) {
    if (error instanceof ArineError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      )
    }
    console.error('[API Error]', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error', code: 'INTERNAL' },
      { status: 500 }
    )
  }
}
```

### Layer 3 — BullMQ Workers (retry with backoff)

```typescript
// Each sub-task: 3 retries, exponential backoff
// Delay: 1s → 2s → 4s between retries
// If sub-task fails after retries: mark FAILED, continue other sub-tasks
// If SCORING fails after retries: mark session FAILED
// Canvas always renders with available data — never fully blank
const worker = new Worker('research', processJob, {
  connection,
  concurrency: 3,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
  },
})
```

### Layer 4 — Server Actions

```typescript
// All server actions return ActionResult<T> — never throw
export async function createFolder(name: string): Promise<ActionResult<Folder>> {
  try {
    const user = await getCurrentUser()
    if (!user) return { success: false, error: 'Not authenticated', code: 'UNAUTHORIZED' }

    const folder = await prisma.folder.create({ data: { name, userId: user.id } })
    return { success: true, data: folder }
  } catch (error) {
    console.error('[createFolder]', error)
    return { success: false, error: 'Failed to create folder' }
  }
}
```

### Layer 5 — Client (React)

```typescript
// Each major panel wrapped in ErrorBoundary
// API/action errors → shadcn Sonner toast
// Streaming errors → inline "Arine encountered an issue, try again" in chat
// SSE disconnect → auto-reconnect once, then show banner
```

---

## 17. Scalability Notes

### What Scales Well (0 → 1,000 users, no changes needed)

- **PostgreSQL**: handles millions of rows; indexes cover all common queries
- **BullMQ**: queue-based means spikes don't crash the app — jobs line up and process
- **OpenRouter**: model-agnostic; change model IDs via admin panel without redeploying
- **Prisma**: migrations version-controlled; schema changes never require manual dashboard work

### What Needs Attention (1,000+ users)

- **Single VPS for workers**: add more worker instances pointing at same Redis queue — BullMQ handles this natively, just increase `concurrency`
- **Supabase free tier**: upgrade to $25/mo paid plan at ~500 MAU
- **Puppeteer**: Chrome is heavy; consider a dedicated small VPS for PDF generation if concurrent exports spike

### What is Deliberately Avoided

- **SSE on Vercel**: Vercel functions have 25s timeout; SSE runs on VPS only (persistent Bun HTTP process)
- **Polling**: SSE gives real-time updates without polling; canvas never stale
- **Shared state via Redis**: all persistent data goes to PostgreSQL; Redis is job queue only — can be cleared without data loss

### Production Deployment Split

```
Vercel              → Next.js 16.2.x frontend (serverless, auto-scaling)
VPS (Docker)        → BullMQ workers + SSE server + Puppeteer (persistent)
Supabase (cloud)    → PostgreSQL + Auth + Storage (managed)
```

---

## 18. Phase 1 Milestone Checklist

### Week 1 — Foundation

- [ ] Monorepo setup (`arine/frontend` + `arine/backend` + `arine/prisma`)
- [ ] Next.js 16.2.x init in `frontend/` with shadcn + Tailwind v4
- [ ] Bun init in `backend/`
- [ ] Prisma schema + first migration (Users, Folders, Sessions, Messages, SubTasks)
- [ ] Docker Compose: Redis + backend service
- [ ] Single `.env` wired to both services
- [ ] Supabase Auth (email + password) — login + signup pages (shadcn login-03)
- [ ] Next.js 16.x middleware (async cookies, protected routes)
- [ ] User sync (Supabase auth callback → Prisma upsert)
- [ ] Three-panel layout shell
- [ ] Collapsible sidebar (localStorage state)

### Week 2 — Research Session + Question Cards

- [ ] `+ New research` modal (Path A / Path B selector)
- [ ] Question flow component (all 6 types — see Section 19)
- [ ] Slide animation between question cards
- [ ] Session creation API route + DB write
- [ ] Chat panel (message thread + streaming AI reply)
- [ ] Context banner (editable)
- [ ] BullMQ worker setup + mock sub-tasks (fake data to test SSE)
- [ ] SSE server on VPS backend (`backend/sse/server.ts`)
- [ ] SSE client in frontend (connects to VPS, not Vercel)
- [ ] Canvas panel skeleton (metric cards + section skeletons)

### Week 3 — Agent Integration

- [ ] Apify: competitor scrape + review mining
- [ ] DataForSEO: keywords + CAC estimate
- [ ] SerpAPI: Google Trends sparklines
- [ ] IndiaMart: supplier search
- [ ] LLM scoring pass (OpenRouter, model from AdminConfig)
- [ ] Full Path A pipeline end-to-end (< 90s target)
- [ ] Canvas auto-save on each sub-task complete
- [ ] Mock mode (seed data toggle)

### Week 4 — Path B + Admin + Polish

- [ ] Path B: niche discovery (Apify Amazon/Meesho + trends)
- [ ] Niche suggestion cards in chat → user picks → Path A runs
- [ ] Admin panel: config table + user table
- [ ] Puppeteer PDF export (VPS, A4, signed URL)
- [ ] Error handling: all 5 layers implemented
- [ ] Rate limiting (read from AdminConfig)
- [ ] End-to-end test: full research session < 90 seconds
- [ ] Vercel deployment config (`vercel.json`, root dir = `frontend/`)

---

## 19. Question Components Spec

Question components render **inline inside the chat panel** as interactive cards. They appear after Arine's first response, one at a time, with a slide animation between each card. Answers are collected and sent with the research job.

### Design Language

Matches the Arine UI exactly: warm beige background (`#F5F0E8`), terracotta accent (`#C0522A`), Playfair Display for question text, DM Sans for UI elements. Slight enhancement: smoother transitions, refined micro-interactions on selection.

### File Structure

```
frontend/components/questions/
├── question-flow.tsx           ← manages sequence, state, slide animation
├── question-card.tsx           ← shared card wrapper (progress, skip, continue)
└── types/
    ├── slider.tsx
    ├── single.tsx
    ├── multiple.tsx
    ├── yes-no.tsx
    ├── number.tsx
    └── text.tsx
```

### Question Definition Type

```typescript
// frontend/types/research.types.ts

export type QuestionType = 'slider' | 'single' | 'multiple' | 'yes-no' | 'number' | 'text'

export interface BaseQuestion {
  id: string
  type: QuestionType
  question: string
  required?: boolean       // if false, skip is allowed (default: false)
}

export interface SliderQuestion extends BaseQuestion {
  type: 'slider'
  min: number
  max: number
  step: number
  defaultValue: number
  prefix?: string          // e.g. '₹'
  suffix?: string          // e.g. 'units'
  formatValue?: (v: number) => string  // e.g. v => '₹' + v.toLocaleString('en-IN')
  minLabel?: string
  midLabel?: string
  maxLabel?: string
}

export interface SingleQuestion extends BaseQuestion {
  type: 'single'
  options: string[]
}

export interface MultipleQuestion extends BaseQuestion {
  type: 'multiple'
  options: string[]
  minSelect?: number
  maxSelect?: number
}

export interface YesNoQuestion extends BaseQuestion {
  type: 'yes-no'
  yesLabel?: string        // default: 'Yes'
  noLabel?: string         // default: 'No'
}

export interface NumberQuestion extends BaseQuestion {
  type: 'number'
  prefix?: string          // e.g. '₹'
  suffix?: string          // e.g. 'units / month'
  placeholder?: string
  min?: number
  max?: number
}

export interface TextQuestion extends BaseQuestion {
  type: 'text'
  placeholder?: string
  minLength?: number
  maxLength?: number
}

export type Question =
  | SliderQuestion
  | SingleQuestion
  | MultipleQuestion
  | YesNoQuestion
  | NumberQuestion
  | TextQuestion

export type QuestionAnswer = string | number | string[] | boolean | null
```

### QuestionFlow Component

```typescript
// frontend/components/questions/question-flow.tsx
'use client'

interface QuestionFlowProps {
  questions: Question[]
  onComplete: (answers: Record<string, QuestionAnswer>) => void
  onSkipAll?: () => void
}

// Internal state:
// - currentIndex: number (which question is active)
// - answers: Record<string, QuestionAnswer>
// - isExiting: boolean (triggers exit animation before advancing)

// Behaviour:
// - Renders one QuestionCard at a time
// - On "Continue": validates answer if required, animates card out (slide left),
//   advances index, new card animates in (slide from right)
// - On "Skip": marks answer as null, same slide animation
// - On last card + Continue: calls onComplete(answers)
// - isExiting drives CSS class swap: cardIn → cardExit animation
```

### QuestionCard Wrapper

```typescript
// frontend/components/questions/question-card.tsx
'use client'

interface QuestionCardProps {
  question: Question
  index: number           // 0-based
  total: number
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
  onContinue: () => void
  onSkip: () => void
  isExiting: boolean
  canContinue: boolean    // false if required and no answer yet
}

// Renders:
// ┌─────────────────────────────────────────┐
// │ Q {index+1} OF {total}     skip →      │  ← header
// │                                         │
// │  {question.question}                    │  ← Playfair Display
// │                                         │
// │  {<TypeComponent />}                    │  ← slider/single/etc
// │                                         │
// │ ─────────────────────────────────────── │
// │                  [Skip]  [Continue →]   │  ← footer
// └─────────────────────────────────────────┘
```

### Slide Animation Spec

```typescript
// Uses CSS keyframes + class swap — no external animation library needed

// cardIn: entering card
@keyframes cardIn {
  from { opacity: 0; transform: translateX(40px) scale(0.98); }
  to   { opacity: 1; transform: translateX(0)    scale(1);    }
}

// cardExit: leaving card (before next mounts)
@keyframes cardExit {
  from { opacity: 1; transform: translateX(0)     scale(1);    }
  to   { opacity: 0; transform: translateX(-48px) scale(0.97); }
}

// Duration: 320ms exit, 340ms enter
// Timing: cubic-bezier(0.32, 0, 0.18, 1)
// Gap between exit end and enter start: 20ms (prevents flash)
```

### Individual Type Components

#### `slider.tsx`
- Large formatted value display (Playfair Display, ~30px) above the slider track
- Native `<input type="range">` with custom terracotta thumb
- Track fills terracotta from left to thumb position (CSS gradient updated on input)
- Min / mid / max labels below track
- Updates `onChange` on every input event

#### `single.tsx`
- Vertical list of option buttons
- Each button: radio dot (left) + option label
- Dot fills terracotta on selection
- Only one selection allowed — selecting new deselects previous
- Hover state: terracotta border + pale terracotta background

#### `multiple.tsx`
- Same visual as `single.tsx` but with checkbox squares instead of radio dots
- Multiple selections allowed
- Selected items show filled terracotta checkbox with white check mark
- If `maxSelect` defined: disables unselected options after limit reached

#### `yes-no.tsx`
- Two large side-by-side cards (grid 2 columns)
- Each card: icon (✓ or ✗, rendered as SVG — no emoji) + label
- Selecting one deselects the other
- Selected card: terracotta border + pale terracotta background

#### `number.tsx`
- Single input with optional prefix badge (e.g. `₹`) and suffix label (e.g. `units / month`)
- Prefix renders as a styled left-side badge inside the input container
- Suffix renders as muted right-side text inside container
- Validates: only digits, respects min/max if defined
- `onChange` fires on every keystroke

#### `text.tsx`
- `<textarea>` that auto-grows with content (min 3 rows)
- Terracotta caret and focus border
- Optional character count shown bottom-right when `maxLength` is defined
- `onChange` fires on every keystroke

### Answered Card (frozen state)

After a question is answered and the next card slides in, the previous answer is shown as a compact frozen summary above the current card:

```
┌─────────────────────────────────────────────────────┐
│ How much can you put into inventory?   ₹50,000  ✓   │
└─────────────────────────────────────────────────────┘
```

- Background: muted beige
- Terracotta filled check circle on right
- Answer value in terracotta text
- Animates in with `fadeUp` (280ms)
- Not interactive — read only

### Usage in Chat

```typescript
// Inside message-list.tsx or chat-panel.tsx
// When Arine sends a message with type 'question_flow':

{message.metadata?.type === 'question_flow' && (
  <QuestionFlow
    questions={message.metadata.questions}
    onComplete={(answers) => {
      // save answers to DB via server action
      // then trigger POST /api/research/start
    }}
  />
)}
```

### Phase 1 Questions (Path A — I have an idea)

```typescript
export const PATH_A_QUESTIONS: Question[] = [
  {
    id: 'sales_channel',
    type: 'single',
    question: 'Which sales channel are you planning to start with?',
    options: ['Amazon India', 'Meesho', 'Own D2C website', 'Instagram / WhatsApp'],
    required: true,
  },
  {
    id: 'target_cities',
    type: 'multiple',
    question: 'Which cities are your primary target markets?',
    options: ['Mumbai', 'Delhi NCR', 'Bengaluru', 'Hyderabad', 'Pune', 'Chennai', 'Pan India'],
    maxSelect: 3,
  },
  {
    id: 'inventory_budget',
    type: 'slider',
    question: 'How much can you put into inventory for the first batch?',
    min: 10000,
    max: 500000,
    step: 5000,
    defaultValue: 50000,
    prefix: '₹',
    formatValue: (v) => '₹' + v.toLocaleString('en-IN'),
    minLabel: '₹10k',
    midLabel: '₹2.5L',
    maxLabel: '₹5L',
    required: true,
  },
  {
    id: 'gst_registered',
    type: 'yes-no',
    question: 'Do you already have a GST number registered?',
    yesLabel: 'Yes, I do',
    noLabel: 'Not yet',
  },
  {
    id: 'monthly_units',
    type: 'number',
    question: 'How many units are you planning to sell per month initially?',
    suffix: 'units / month',
    placeholder: 'e.g. 200',
    min: 1,
  },
  {
    id: 'differentiator',
    type: 'text',
    question: 'What makes your product different from what\'s already on Amazon?',
    placeholder: 'e.g. premium Kashmiri saffron with lab certificate, targeted at health-conscious urban buyers…',
    maxLength: 300,
  },
]
```

---

*PRD Version 0.2 — Arine Phase 1 — Prepared for Kai (ItsArises)*
*Next revision after Phase 1 launch: multi-workspace, sharing, voice input, retry failed jobs from admin*
