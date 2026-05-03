'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { Question, QuestionAnswer } from '@/types/research.types'

interface QuestionCardProps {
  question: Question
  index: number
  total: number
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
  onContinue: () => void
  onSkip: () => void
  isExiting: boolean
  canContinue: boolean
  children: React.ReactNode
}

export function QuestionCard({
  question,
  index,
  total,
  value,
  onChange,
  onContinue,
  onSkip,
  isExiting,
  canContinue,
  children,
}: QuestionCardProps) {
  return (
    <div
      className={cn(
        'w-full max-w-2xl mx-auto',
        isExiting ? 'animate-card-exit' : 'animate-card-in'
      )}
    >
      <div className="rounded-lg border border-border bg-background p-6 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm font-medium text-muted-foreground">
            Q {index + 1} OF {total}
          </span>
          {!question.required && (
            <button
              onClick={onSkip}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              skip →
            </button>
          )}
        </div>

        {/* Question Text */}
        <h2 className="text-2xl font-semibold mb-8 leading-tight">
          {question.question}
        </h2>

        {/* Question Type Component */}
        <div className="mb-8">{children}</div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
          {!question.required && (
            <Button
              variant="outline"
              onClick={onSkip}
              disabled={isExiting}
            >
              Skip
            </Button>
          )}
          <Button
            onClick={onContinue}
            disabled={!canContinue || isExiting}
          >
            Continue →
          </Button>
        </div>
      </div>
    </div>
  )
}
