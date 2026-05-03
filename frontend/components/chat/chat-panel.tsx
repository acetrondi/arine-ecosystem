'use client'

import { useState } from 'react'
import { MessageBubble } from './message-bubble'
import { ChatInput } from './chat-input'
import { ChatEmpty } from './chat-empty'
import { MemoryBanner } from './memory-banner'
import { QuestionFlow } from '../questions/question-flow'
import type { Question, QuestionAnswer } from '@/types/research.types'

interface Message {
  id: string
  role: 'USER' | 'ASSISTANT'
  content: string
  createdAt: Date
}

interface ChatPanelProps {
  initialMessages?: Message[]
  onResearchStart?: () => void
  onResearchComplete?: (data: any) => void
}

// Mock questions for UI testing
const mockQuestions: Question[] = [
  {
    id: 'q1',
    type: 'slider',
    question: 'What is your initial budget for this venture?',
    required: true,
    min: 10000,
    max: 1000000,
    step: 10000,
    defaultValue: 50000,
    formatValue: (val: number) => `₹${(val / 1000).toFixed(0)}K`,
  },
  {
    id: 'q2',
    type: 'single',
    question: 'Who is your primary target customer?',
    required: true,
    options: [
      'Urban millennials (25-35)',
      'Families with young children',
      'Working professionals',
      'Senior citizens',
      'Students',
    ],
  },
  {
    id: 'q3',
    type: 'multiple',
    question: 'Which sales channels are you considering?',
    required: false,
    options: [
      'Own website',
      'Amazon',
      'Flipkart',
      'Instagram/Facebook',
      'Retail stores',
      'WhatsApp Business',
    ],
    maxSelect: 3,
  },
  {
    id: 'q4',
    type: 'yes-no',
    question: 'Do you already have supplier connections for this product?',
    required: true,
    yesLabel: 'Yes, I have suppliers',
    noLabel: 'No, need to find',
  },
  {
    id: 'q5',
    type: 'number',
    question: 'What is your target monthly sales volume?',
    required: false,
    min: 10,
    max: 10000,
    placeholder: 'Enter units per month',
    suffix: 'units/month',
  },
  {
    id: 'q6',
    type: 'text',
    question: 'Any specific requirements or constraints we should know about?',
    required: false,
    placeholder: 'E.g., organic certification, eco-friendly packaging, regional focus...',
    maxLength: 500,
    minLength: 20,
  },
]

export function ChatPanel({ initialMessages = [], onResearchStart, onResearchComplete }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [showQuestions, setShowQuestions] = useState(false)

  const handleSend = (content: string) => {
    const newMessage: Message = {
      id: `m${Date.now()}`,
      role: 'USER',
      content,
      createdAt: new Date(),
    }
    setMessages((prev) => [...prev, newMessage])

    // Mock AI response after 1 second
    setTimeout(() => {
      const aiMessage: Message = {
        id: `m${Date.now()}`,
        role: 'ASSISTANT',
        content: "Great! I'll help you research that. Let me ask you a few quick questions to understand your requirements better.",
        createdAt: new Date(),
      }
      setMessages((prev) => [...prev, aiMessage])

      // Show questionnaire after 1.5 seconds
      setTimeout(() => {
        setShowQuestions(true)
      }, 1500)
    }, 1000)
  }

  const handleQuestionComplete = async (answers: Record<string, QuestionAnswer>) => {
    setShowQuestions(false)

    const summaryMessage: Message = {
      id: `m${Date.now()}`,
      role: 'ASSISTANT',
      content: `Perfect! I've received your answers. Now let me start researching this opportunity for you. I'll analyze:\n\n• Market size and demand\n• Competitor landscape\n• SEO keywords\n• Customer sentiment\n• Supplier options\n• And more...\n\nThis will take a few minutes. You can see the results appear on the canvas to the right.`,
      createdAt: new Date(),
    }
    setMessages((prev) => [...prev, summaryMessage])

    console.log('Question answers:', answers)

    // Trigger canvas loading state
    onResearchStart?.()

    // Simulate research with mock data after 3 seconds
    setTimeout(async () => {
      const { mockCanvasData } = await import('@/lib/mock-data')
      onResearchComplete?.(mockCanvasData)

      const completeMessage: Message = {
        id: `m${Date.now()}`,
        role: 'ASSISTANT',
        content: `✓ Research complete! I've analyzed the premium saffron gift box market and the results look promising. Check out the full report on the canvas to the right.\n\nKey highlights:\n• Strong demand with 78/100 score\n• Moderate competition (62/100)\n• Clear differentiation opportunities\n• **Final verdict: GO** - This is worth pursuing!`,
        createdAt: new Date(),
      }
      setMessages((prev) => [...prev, completeMessage])
    }, 3000)
  }

  const isEmpty = messages.length === 0

  return (
    <div className="w-96 border-r border-border flex flex-col h-full bg-card">
      {/* Memory Banner */}
      {!isEmpty && messages.length > 0 && (
        <div className="pt-3.5">
          <MemoryBanner />
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {isEmpty ? (
          <ChatEmpty onPick={handleSend} />
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                role={message.role}
                content={message.content}
                timestamp={message.createdAt}
              />
            ))}

            {/* Question Flow */}
            {showQuestions && (
              <div className="mt-4">
                <QuestionFlow
                  questions={mockQuestions}
                  onComplete={handleQuestionComplete}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      {!showQuestions && <ChatInput onSend={handleSend} />}
    </div>
  )
}
