'use client'

import { cn } from '@/lib/utils'
import type { MultipleQuestion as MultipleQuestionType, QuestionAnswer } from '@/types/research.types'

interface MultipleQuestionProps {
  question: MultipleQuestionType
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
}

export function MultipleQuestion({ question, value, onChange }: MultipleQuestionProps) {
  const selectedOptions = (value as string[]) || []

  const toggleOption = (option: string) => {
    const isSelected = selectedOptions.includes(option)

    if (isSelected) {
      onChange(selectedOptions.filter((o) => o !== option))
    } else {
      // Check maxSelect limit
      if (question.maxSelect && selectedOptions.length >= question.maxSelect) {
        return
      }
      onChange([...selectedOptions, option])
    }
  }

  const isDisabled = (option: string) => {
    return (
      !selectedOptions.includes(option) &&
      question.maxSelect !== undefined &&
      selectedOptions.length >= question.maxSelect
    )
  }

  return (
    <div className="space-y-3">
      {question.options.map((option) => {
        const isSelected = selectedOptions.includes(option)
        const disabled = isDisabled(option)

        return (
          <button
            key={option}
            onClick={() => toggleOption(option)}
            disabled={disabled}
            className={cn(
              'w-full flex items-center gap-3 rounded-lg border p-4 text-left transition-all',
              disabled && 'opacity-50 cursor-not-allowed',
              !disabled && isSelected && 'border-foreground bg-muted',
              !disabled && !isSelected && 'border-border bg-background hover:border-foreground/50 hover:bg-muted/50'
            )}
          >
            <div
              className={cn(
                'flex h-5 w-5 items-center justify-center rounded border-2',
                isSelected ? 'border-foreground bg-foreground' : 'border-current'
              )}
            >
              {isSelected && (
                <svg
                  className="h-3 w-3 text-background"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className="flex-1 text-sm font-medium">{option}</span>
          </button>
        )
      })}

      {question.maxSelect && (
        <p className="text-xs text-muted-foreground text-center">
          Select up to {question.maxSelect} option{question.maxSelect > 1 ? 's' : ''}
        </p>
      )}
    </div>
  )
}
