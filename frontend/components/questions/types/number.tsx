'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import type { NumberQuestion as NumberQuestionType, QuestionAnswer } from '@/types/research.types'

interface NumberQuestionProps {
  question: NumberQuestionType
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
}

export function NumberQuestion({ question, value, onChange }: NumberQuestionProps) {
  const [inputValue, setInputValue] = useState(value?.toString() || '')

  useEffect(() => {
    setInputValue(value?.toString() || '')
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value

    // Allow empty or numbers only
    if (val === '' || /^\d+$/.test(val)) {
      setInputValue(val)

      if (val === '') {
        onChange(null)
      } else {
        const num = parseInt(val, 10)

        // Check min/max constraints
        if (question.min !== undefined && num < question.min) return
        if (question.max !== undefined && num > question.max) return

        onChange(num)
      }
    }
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        {question.prefix && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 rounded bg-muted px-2 py-1 text-sm font-medium">
            {question.prefix}
          </div>
        )}
        <Input
          type="text"
          inputMode="numeric"
          placeholder={question.placeholder}
          value={inputValue}
          onChange={handleChange}
          className={question.prefix ? 'pl-16' : ''}
        />
        {question.suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            {question.suffix}
          </div>
        )}
      </div>

      {(question.min !== undefined || question.max !== undefined) && (
        <p className="text-xs text-muted-foreground">
          {question.min !== undefined && question.max !== undefined
            ? `Enter a number between ${question.min} and ${question.max}`
            : question.min !== undefined
            ? `Minimum: ${question.min}`
            : `Maximum: ${question.max}`}
        </p>
      )}
    </div>
  )
}
