/**
 * BullMQ Worker - Main Orchestrator
 * Processes research jobs by running 8 sub-tasks
 */

import { Worker, Job } from 'bullmq'
import { redis } from '../lib/redis.js'
import { prisma } from '../lib/prisma.js'
import { emitSSE } from '../lib/sse.js'
import type { ResearchJobData } from '../lib/queue.js'

// Import sub-task handlers
import { runMarketSize } from './tasks/market-size.js'
import { runCompetitorScrape } from './tasks/competitor-scrape.js'
import { runSEOKeywords } from './tasks/seo-keywords.js'
import { runReviewMining } from './tasks/review-mining.js'
import { runSocialTrends } from './tasks/social-trends.js'
import { runSupplierSearch } from './tasks/supplier-search.js'
import { runCACEstimate } from './tasks/cac-estimate.js'
import { runScoring } from './tasks/scoring.js'

/**
 * Main job processor
 */
async function processResearchJob(job: Job<ResearchJobData>) {
  const { sessionId, userId, productIdea, targetMarket, competitors, budget, channels, additionalContext } = job.data

  console.log(`\n🚀 Starting research job for session ${sessionId}`)

  try {
    // Update session status to RUNNING
    await prisma.researchSession.update({
      where: { id: sessionId },
      data: {
        status: 'RUNNING',
        jobId: job.id
      }
    })

    // Create SubTask records
    const taskTypes = [
      'MARKET_SIZE',
      'COMPETITOR_SCRAPE',
      'SEO_KEYWORDS',
      'REVIEW_MINING',
      'SOCIAL_TRENDS',
      'SUPPLIER_SEARCH',
      'CAC_ESTIMATE',
      'SCORING'
    ]

    await Promise.all(
      taskTypes.map(taskType =>
        prisma.subTask.create({
          data: {
            sessionId,
            taskType: taskType as any,
            status: 'PENDING'
          }
        })
      )
    )

    // Run 7 data collection tasks in parallel
    const dataResults = await Promise.allSettled([
      runSubTask('MARKET_SIZE', sessionId, async () =>
        runMarketSize(sessionId, productIdea)
      ),
      runSubTask('COMPETITOR_SCRAPE', sessionId, async () =>
        runCompetitorScrape(sessionId, productIdea, competitors)
      ),
      runSubTask('SEO_KEYWORDS', sessionId, async () =>
        runSEOKeywords(sessionId, productIdea)
      ),
      runSubTask('REVIEW_MINING', sessionId, async () =>
        runReviewMining(sessionId, productIdea)
      ),
      runSubTask('SOCIAL_TRENDS', sessionId, async () =>
        runSocialTrends(sessionId, productIdea)
      ),
      runSubTask('SUPPLIER_SEARCH', sessionId, async () =>
        runSupplierSearch(sessionId, productIdea)
      ),
      runSubTask('CAC_ESTIMATE', sessionId, async () =>
        runCACEstimate(sessionId, productIdea, budget, channels)
      )
    ])

    // Collect successful results
    const collectedData: any = {}
    const taskNames = ['marketSize', 'competitors', 'seoKeywords', 'reviews', 'socialTrends', 'suppliers', 'cacEstimate']

    dataResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        collectedData[taskNames[index]] = result.value
      }
    })

    console.log(`\n📊 Data collection complete. Running final scoring...`)

    // Run SCORING task with all collected data
    const scoringResult = await runSubTask('SCORING', sessionId, async () =>
      runScoring(sessionId, productIdea, collectedData)
    )

    // Build final canvas data
    const canvasData = {
      productIdea,
      targetMarket,
      marketSize: collectedData.marketSize,
      competitors: collectedData.competitors,
      seoKeywords: collectedData.seoKeywords,
      reviews: collectedData.reviews,
      socialTrends: collectedData.socialTrends,
      suppliers: collectedData.suppliers,
      cacEstimate: collectedData.cacEstimate,
      scoring: scoringResult,
      generatedAt: new Date().toISOString()
    }

    // Update session with final data
    await prisma.researchSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        canvasData,
        canvasVersion: { increment: 1 }
      }
    })

    // Emit final SSE event
    emitSSE(sessionId, {
      type: 'session_complete',
      canvasData,
      sessionId
    })

    console.log(`\n✅ Research job completed for session ${sessionId}`)

  } catch (error) {
    console.error(`\n❌ Research job failed for session ${sessionId}:`, error)

    // Update session status to FAILED
    await prisma.researchSession.update({
      where: { id: sessionId },
      data: { status: 'FAILED' }
    })

    // Emit failure event
    emitSSE(sessionId, {
      type: 'session_failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      sessionId
    })

    throw error
  }
}

/**
 * Helper to run a sub-task with SSE events and DB updates
 */
async function runSubTask<T>(
  taskType: string,
  sessionId: string,
  handler: () => Promise<T>
): Promise<T> {
  console.log(`  ⏳ Starting ${taskType}...`)

  // Emit start event
  emitSSE(sessionId, {
    type: 'subtask_start',
    taskType,
    sessionId
  })

  // Update DB
  await prisma.subTask.updateMany({
    where: {
      sessionId,
      taskType: taskType as any
    },
    data: {
      status: 'RUNNING',
      startedAt: new Date()
    }
  })

  try {
    const result = await handler()

    // Update DB - success
    await prisma.subTask.updateMany({
      where: {
        sessionId,
        taskType: taskType as any
      },
      data: {
        status: 'COMPLETED',
        result: result as any,
        completedAt: new Date()
      }
    })

    // Emit complete event
    emitSSE(sessionId, {
      type: 'subtask_complete',
      taskType,
      result,
      sessionId
    })

    console.log(`  ✅ ${taskType} completed`)
    return result

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    console.error(`  ❌ ${taskType} failed:`, errorMessage)

    // Update DB - failure
    await prisma.subTask.updateMany({
      where: {
        sessionId,
        taskType: taskType as any
      },
      data: {
        status: 'FAILED',
        error: errorMessage,
        completedAt: new Date()
      }
    })

    // Emit failure event
    emitSSE(sessionId, {
      type: 'subtask_failed',
      taskType,
      error: errorMessage,
      sessionId
    })

    // Don't throw - allow other tasks to continue
    return null as T
  }
}

// Create worker
const worker = new Worker('research', processResearchJob, {
  connection: redis,
  concurrency: 2, // Process 2 jobs concurrently
  limiter: {
    max: 5, // Max 5 jobs
    duration: 60000 // per minute
  }
})

worker.on('completed', (job) => {
  console.log(`\n✅ Job ${job.id} completed`)
})

worker.on('failed', (job, err) => {
  console.error(`\n❌ Job ${job?.id} failed:`, err.message)
})

worker.on('error', (err) => {
  console.error('\n❌ Worker error:', err)
})

console.log('🔄 BullMQ worker started and listening for jobs...')
