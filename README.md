# Arine - D2C Product Research Intelligence Platform

Phase 1 implementation using Next.js 16.2.x, Supabase, Bun, BullMQ, and OpenRouter.

## Architecture

```
arine/
├── frontend/          # Next.js 16.2.x (Vercel)
├── backend/           # Bun workers + SSE server (VPS)
├── prisma/            # Shared database schema
├── docker-compose.yml # Redis container
└── .env               # Shared environment variables
```

## Prerequisites Completed ✅

- [x] Supabase project created
- [x] PostgreSQL database connected
- [x] Prisma schema generated
- [x] Redis Docker container running
- [x] OpenRouter API key configured
- [x] Apify API token configured
- [x] VPS setup (Node.js, Bun, Docker)

## Quick Start

### 1. Start Redis

```bash
docker compose up -d
```

Verify Redis is running:
```bash
docker ps
# Should show arine-redis container
```

### 2. Start Backend Services

**Terminal 1 - SSE Server:**
```bash
cd backend
bun run sse
```

This starts the Server-Sent Events server on `http://localhost:4000` for real-time updates.

**Terminal 2 - Worker:**
```bash
cd backend
bun run worker
```

This starts the BullMQ worker that processes research jobs.

### 3. Start Frontend

```bash
cd frontend
npm run dev
# or
bun dev
```

Frontend runs on `http://localhost:3000`

## Environment Variables

All environment variables are in the root `.env` file:

```env
# Database
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# APIs
OPENROUTER_API_KEY=sk-or-v1-...
APIFY_API_TOKEN=apify_api_...

# Admin
ADMIN_SECRET=...

# URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
BACKEND_URL=http://localhost:4000
```

## Database Commands

From the root directory:

```bash
# Generate Prisma client
npm run prisma:generate

# Push schema changes (dev)
npm run prisma:push

# Create migration (production)
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio
```

## Project Structure

### Backend (`/backend`)

- **`lib/`** - Shared utilities
  - `prisma.ts` - Database client
  - `redis.ts` - Redis connection
  - `queue.ts` - BullMQ queue setup
  - `sse.ts` - SSE event manager
  - `openrouter.ts` - OpenRouter LLM client
  - `proxy.ts` - Apify API wrappers
  - `errors.ts` - Custom error classes

- **`workers/`** - BullMQ job processors
  - `index.ts` - Main orchestrator
  - `tasks/market-size.ts` - Market research
  - `tasks/competitor-scrape.ts` - Amazon competitor analysis
  - `tasks/seo-keywords.ts` - Keyword research
  - `tasks/review-mining.ts` - Customer pain point extraction
  - `tasks/social-trends.ts` - Instagram/YouTube/Reddit trends
  - `tasks/supplier-search.ts` - Indian supplier discovery
  - `tasks/cac-estimate.ts` - Customer acquisition cost estimation
  - `tasks/scoring.ts` - Final scoring & recommendations

- **`sse/`** - Real-time streaming
  - `server.ts` - Bun HTTP server for SSE

### Frontend (`/frontend`)

Setup complete with:
- Next.js 16.2.x (App Router)
- Supabase Auth
- shadcn/ui components
- Tailwind CSS v4

## How It Works

1. **User submits product idea** → Next.js creates a research session in the database
2. **Job queued to Redis** → BullMQ picks up the job
3. **7 parallel sub-tasks run**:
   - Market Size
   - Competitor Scrape
   - SEO Keywords
   - Review Mining
   - Social Trends
   - Supplier Search
   - CAC Estimate
4. **Scoring runs after** all data tasks complete
5. **Real-time updates** via SSE to the frontend
6. **Canvas updates incrementally** as each task completes
7. **Final report generated** with scores and recommendations

## Sub-Task Details

| Task | Tool | Duration | Output |
|------|------|----------|--------|
| MARKET_SIZE | Google Search + Claude | ~10s | TAM, SAM, CAGR, India market size |
| COMPETITOR_SCRAPE | Apify (Amazon) | ~15s | Top 5 competitors, pricing, ratings |
| SEO_KEYWORDS | Apify (Google) + Claude | ~10s | Top 10 keywords with volume/difficulty |
| REVIEW_MINING | Apify (Amazon) + Claude | ~20s | Customer pain points from reviews |
| SOCIAL_TRENDS | Apify (Instagram/YouTube/Reddit) | ~15s | Trending content angles, hashtags |
| SUPPLIER_SEARCH | Apify (Google) + Claude | ~10s | Top 3 Indian suppliers, MOQ, pricing |
| CAC_ESTIMATE | Google Search + Claude | ~10s | Channel-wise acquisition costs |
| SCORING | Claude Opus 4.7 (xhigh effort) | ~15s | 4 scores + verdict + takeaways |

**Total time:** ~60-90 seconds

## API Endpoints

### Backend (VPS - Bun)

- `GET /stream/:sessionId` - SSE stream for real-time updates
- `GET /health` - Health check

### Frontend (Next.js API Routes)

- `POST /api/research/start` - Create session & queue job
- `GET /api/research/:id` - Get session details
- `POST /api/research/:id/export-pdf` - Generate PDF report
- `GET /api/admin/*` - Admin dashboard routes

## Models Used

- **Claude Opus 4.7** (via OpenRouter)
  - Adaptive thinking enabled
  - `xhigh` effort for coding/research tasks
  - Model ID: `anthropic/claude-opus-4-7`

## External APIs

- **Apify** - All web scraping (Amazon, Google, Instagram, YouTube, Reddit)
- **OpenRouter** - LLM inference (Claude Opus 4.7)

Note: We're using Apify for all scraping tasks instead of DataForSEO, SerpAPI, and IndiaMart as requested.

## Monitoring

### Check Redis
```bash
docker exec -it arine-redis redis-cli ping
# Should output: PONG
```

### Check BullMQ Queue
```bash
docker exec -it arine-redis redis-cli
> KEYS *
> LLEN bull:research:waiting
```

### Check Logs
```bash
# SSE server logs
cd backend && bun run sse

# Worker logs
cd backend && bun run worker
```

## Troubleshooting

### Redis connection failed
```bash
# Restart Redis
docker compose restart

# Check Redis logs
docker logs arine-redis
```

### Worker not picking up jobs
```bash
# Check Redis connection
docker exec -it arine-redis redis-cli ping

# Restart worker
cd backend && bun run worker
```

### SSE connection timeout
- Make sure SSE server is running on port 4000
- Check firewall allows port 4000
- Verify BACKEND_URL in .env

## Next Steps

1. **Frontend Implementation** (Week 2-3)
   - Question card flow
   - Three-panel layout
   - Canvas components
   - SSE connection

2. **Admin Dashboard** (Week 4)
   - Session viewer
   - Cost tracking
   - Feedback collection

3. **PDF Generation** (Week 3)
   - Puppeteer setup
   - Canvas to PDF conversion

## Production Deployment

### Frontend → Vercel
```bash
cd frontend
vercel
```

### Backend → VPS
```bash
# Use PM2 to manage processes
pm2 start backend/sse/server.ts --name arine-sse --interpreter bun
pm2 start backend/workers/index.ts --name arine-worker --interpreter bun
```

## License

Proprietary - Arine Phase 1
