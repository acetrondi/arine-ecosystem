/**
 * SSE Server (Bun HTTP)
 * Long-lived connections for real-time research updates
 */

import { addSSEClient, removeSSEClient } from '../lib/sse.js'
import { researchQueue } from '../lib/queue.js'

const PORT = parseInt(process.env.PORT || '4000', 10)

const server = Bun.serve({
  port: PORT,

  async fetch(req) {
    const url = new URL(req.url)

    // Health check
    if (url.pathname === '/health') {
      return new Response('OK', { status: 200 })
    }

    // Enqueue research job: POST /api/research/start
    if (url.pathname === '/api/research/start' && req.method === 'POST') {
      try {
        const body = await req.json() as Record<string, unknown>
        const { sessionId, userId, productIdea, targetMarket, competitors, budget, channels, additionalContext } = body

        if (!sessionId || !productIdea) {
          return Response.json(
            { success: false, error: 'sessionId and productIdea are required' },
            { status: 400, headers: { 'Access-Control-Allow-Origin': '*' } }
          )
        }

        const job = await researchQueue.add(
          `research-${sessionId}`,
          {
            sessionId: sessionId as string,
            userId: (userId as string) || 'anonymous',
            productIdea: productIdea as string,
            targetMarket: (targetMarket as string) || 'India',
            competitors: (competitors as string[]) || [],
            budget: (budget as number) || undefined,
            channels: (channels as string[]) || [],
            additionalContext: (additionalContext as string) || '',
          },
          { jobId: `research-${sessionId}-${Date.now()}` }
        )

        return Response.json(
          { success: true, jobId: job.id, sessionId },
          { headers: { 'Access-Control-Allow-Origin': '*' } }
        )
      } catch (error) {
        console.error('Failed to enqueue research job:', error)
        return Response.json(
          { success: false, error: error instanceof Error ? error.message : 'Failed to start research' },
          { status: 500, headers: { 'Access-Control-Allow-Origin': '*' } }
        )
      }
    }

    // SSE stream endpoint: /stream/:sessionId
    const streamMatch = url.pathname.match(/^\/stream\/([a-zA-Z0-9_-]+)$/)
    if (streamMatch && req.method === 'GET') {
      const sessionId = streamMatch[1]

      // Create SSE stream
      const stream = new ReadableStream({
        start(controller) {
          // Send initial connection message
          const encoder = new TextEncoder()
          const welcome = encoder.encode('data: {"type":"connected"}\n\n')
          controller.enqueue(welcome)

          // Register client
          addSSEClient(sessionId, controller)

          // Keep-alive ping every 30 seconds
          const keepAlive = setInterval(() => {
            try {
              const ping = encoder.encode(': ping\n\n')
              controller.enqueue(ping)
            } catch (err) {
              clearInterval(keepAlive)
            }
          }, 30000)

          // Cleanup on close
          req.signal.addEventListener('abort', () => {
            clearInterval(keepAlive)
            removeSSEClient(sessionId, controller)
            try {
              controller.close()
            } catch (err) {
              // Already closed
            }
          })
        }
      })

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      })
    }

    // CORS preflight
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      })
    }

    return new Response('Not Found', { status: 404 })
  }
})

console.log(`\n🌐 SSE Server running on http://localhost:${PORT}`)
console.log(`   Health:   http://localhost:${PORT}/health`)
console.log(`   Stream:   http://localhost:${PORT}/stream/:sessionId`)
console.log(`   Research: POST http://localhost:${PORT}/api/research/start\n`)
