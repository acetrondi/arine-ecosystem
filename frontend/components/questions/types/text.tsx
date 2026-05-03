'use client'

import { useState, useEffect, useRef } from 'react'
import { Textarea } from '@/components/ui/textarea'
import type { TextQuestion as TextQuestionType, QuestionAnswer } from '@/types/research.types'

interface TextQuestionProps {
  question: TextQuestionType
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
}

export function TextQuestion({ question, value, onChange }: TextQuestionProps) {
  const [inputValue, setInputValue] = useState((value as string) || '')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setInputValue((value as string) || '')
  }, [value])

  // Auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [inputValue])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value

    // Check maxLength
    if (question.maxLength && val.length > question.maxLength) {
      return
    }

    setInputValue(val)
    onChange(val || null)
  }

  const characterCount = inputValue.length

  return (
    <div className="space-y-2">
      <Textarea
        ref={textareaRef}
        placeholder={question.placeholder}
        value={inputValue}
        onChange={handleChange}
        rows={3}
        className="min-h-[80px] resize-none"
      />

      <div className="flex justify-between text-xs text-muted-foreground">
        <div>
          {question.minLength && characterCount < question.minLength && (
            <span>Minimum {question.minLength} characters</span>
          )}
        </div>
        {question.maxLength && (
          <span>
            {characterCount} / {question.maxLength}
          </span>
        )}
      </div>
    </div>
  )
}
