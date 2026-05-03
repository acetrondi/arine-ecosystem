'use client'

import { cn } from '@/lib/utils'
import type { SingleQuestion as SingleQuestionType, QuestionAnswer } from '@/types/research.types'

interface SingleQuestionProps {
  question: SingleQuestionType
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
}

export function SingleQuestion({ question, value, onChange }: SingleQuestionProps) {
  return (
    <div className="space-y-3">
      {question.options.map((option) => {
        const isSelected = value === option

        return (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={cn(
              'w-full flex items-center gap-3 rounded-lg border p-4 text-left transition-all',
              isSelected
                ? 'border-foreground bg-muted'
                : 'border-border bg-background hover:border-foreground/50 hover:bg-muted/50'
            )}
          >
            <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-current">
              {isSelected && (
                <div className="h-2.5 w-2.5 rounded-full bg-foreground" />
              )}
            </div>
            <span className="flex-1 text-sm font-medium">{option}</span>
          </button>
        )
      })}
    </div>
  )
}
