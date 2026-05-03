import { Queue } from 'bullmq'
import { redis } from './redis.js'

export interface ResearchJobData {
  sessionId: string
  userId: string
  productIdea: string
  targetMarket: string
  competitors?: string[]
  budget?: number
  channels?: string[]
  additionalContext?: string
}

// Create research job queue
export const researchQueue = new Queue<ResearchJobData>('research', {
  connection: redis,
  defaultJobOptions: {
    attempts: 1, // No retries - we handle failures gracefully
    removeOnComplete: {
      age: 3600 * 24, // Keep completed jobs for 24 hours
      count: 1000
    },
    removeOnFail: {
      age: 3600 * 24 * 7 // Keep failed jobs for 7 days
    }
  }
})

console.log('✓ BullMQ queue initialized')
