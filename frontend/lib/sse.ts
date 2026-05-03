'use client'

const SSE_URL = process.env.NEXT_PUBLIC_SSE_URL || 'http://localhost:4000'

export interface SSEEvent {
  type: 'connected' | 'subtask_start' | 'subtask_complete' | 'subtask_failed' | 'session_complete' | 'session_failed'
  taskType?: string
  result?: unknown
  error?: string
  canvasData?: unknown
  sessionId?: string
}

export function connectSSE(
  sessionId: string,
  onEvent: (event: SSEEvent) => void,
  onError?: (error: Event) => void
): () => void {
  const eventSource = new EventSource(`${SSE_URL}/stream/${sessionId}`)

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data) as SSEEvent
      onEvent(data)

      if (data.type === 'session_complete' || data.type === 'session_failed') {
        eventSource.close()
      }
    } catch {
      // Ignore unparseable messages (ping comments, etc.)
    }
  }

  eventSource.onerror = (error) => {
    onError?.(error)
  }

  return () => eventSource.close()
}

export async function startResearch(params: {
  sessionId: string
  productIdea: string
  userId?: string
  targetMarket?: string
  competitors?: string[]
  budget?: number
  channels?: string[]
  additionalContext?: string
}): Promise<{ success: boolean; jobId?: string; error?: string }> {
  const res = await fetch('/api/research/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })

  return res.json()
}
