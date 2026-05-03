'use client'

import { useState } from 'react'
import { ChatPanel } from '@/components/chat/chat-panel'
import { CanvasPanel } from '@/components/canvas/canvas-panel'
import type { CanvasData } from '@/types/canvas.types'

// Mock initial messages for UI development
const mockInitialMessages = [
  {
    id: 'm1',
    role: 'ASSISTANT' as const,
    content: "Hi! I'm Arine, your product research assistant. Tell me about the product idea you'd like to research, and I'll help you validate if it's worth pursuing.",
    createdAt: new Date('2026-05-03T10:00:00'),
  },
]

export default function SessionPage() {
  const [canvasData, setCanvasData] = useState<CanvasData | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleResearchStart = () => {
    setIsLoading(true)
  }

  const handleResearchComplete = (data: CanvasData) => {
    setCanvasData(data)
    setIsLoading(false)
  }

  return (
    <div className="flex h-screen">
      <ChatPanel
        initialMessages={mockInitialMessages}
        onResearchStart={handleResearchStart}
        onResearchComplete={handleResearchComplete}
      />
      <CanvasPanel data={canvasData} isLoading={isLoading} />
    </div>
  )
}
