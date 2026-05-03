/**
 * SSE (Server-Sent Events) manager for real-time updates
 */

type SSEClient = {
  sessionId: string
  controller: ReadableStreamDefaultController
}

const clients = new Map<string, SSEClient[]>()

export function addSSEClient(sessionId: string, controller: ReadableStreamDefaultController) {
  if (!clients.has(sessionId)) {
    clients.set(sessionId, [])
  }
  clients.get(sessionId)!.push({ sessionId, controller })
  console.log(`✓ SSE client connected for session ${sessionId}`)
}

export function removeSSEClient(sessionId: string, controller: ReadableStreamDefaultController) {
  const sessionClients = clients.get(sessionId)
  if (sessionClients) {
    const index = sessionClients.findIndex(c => c.controller === controller)
    if (index > -1) {
      sessionClients.splice(index, 1)
      console.log(`✓ SSE client disconnected from session ${sessionId}`)
    }
    if (sessionClients.length === 0) {
      clients.delete(sessionId)
    }
  }
}

export type SSEEvent =
  | { type: 'subtask_start'; taskType: string; sessionId: string }
  | { type: 'subtask_progress'; taskType: string; progress: number; message?: string; sessionId: string }
  | { type: 'subtask_complete'; taskType: string; result: any; sessionId: string }
  | { type: 'subtask_failed'; taskType: string; error: string; sessionId: string }
  | { type: 'session_complete'; canvasData: any; sessionId: string }
  | { type: 'session_failed'; error: string; sessionId: string }

export function emitSSE(sessionId: string, event: SSEEvent) {
  const sessionClients = clients.get(sessionId)
  if (!sessionClients || sessionClients.length === 0) {
    console.log(`⚠ No SSE clients for session ${sessionId}`)
    return
  }

  const message = `data: ${JSON.stringify(event)}\n\n`
  const encoder = new TextEncoder()
  const data = encoder.encode(message)

  sessionClients.forEach(({ controller }) => {
    try {
      controller.enqueue(data)
    } catch (err) {
      console.error(`✗ Failed to send SSE to client:`, err)
    }
  })

  console.log(`✓ SSE event sent to ${sessionClients.length} client(s):`, event.type)
}
