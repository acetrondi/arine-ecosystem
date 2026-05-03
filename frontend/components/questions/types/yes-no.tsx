'use client'

import { cn } from '@/lib/utils'
import type { YesNoQuestion as YesNoQuestionType, QuestionAnswer } from '@/types/research.types'

interface YesNoQuestionProps {
  question: YesNoQuestionType
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
}

export function YesNoQuestion({ question, value, onChange }: YesNoQuestionProps) {
  const yesLabel = question.yesLabel || 'Yes'
  const noLabel = question.noLabel || 'No'

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Yes Card */}
      <button
        onClick={() => onChange(true)}
        className={cn(
          'flex flex-col items-center justify-center gap-4 rounded-lg border p-8 transition-all',
          value === true
            ? 'border-foreground bg-muted'
            : 'border-border bg-background hover:border-foreground/50 hover:bg-muted/50'
        )}
      >
        <svg
          className="h-12 w-12"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <span className="text-lg font-medium">{yesLabel}</span>
      </button>

      {/* No Card */}
      <button
        onClick={() => onChange(false)}
        className={cn(
          'flex flex-col items-center justify-center gap-4 rounded-lg border p-8 transition-all',
          value === false
            ? 'border-foreground bg-muted'
            : 'border-border bg-background hover:border-foreground/50 hover:bg-muted/50'
        )}
      >
        <svg
          className="h-12 w-12"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
        <span className="text-lg font-medium">{noLabel}</span>
      </button>
    </div>
  )
}
