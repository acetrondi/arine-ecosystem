'use client'

import { useState, useCallback } from 'react'
import { QuestionCard } from './question-card'
import { SliderQuestion } from './types/slider'
import { SingleQuestion } from './types/single'
import { MultipleQuestion } from './types/multiple'
import { YesNoQuestion } from './types/yes-no'
import { NumberQuestion } from './types/number'
import { TextQuestion } from './types/text'
import type { Question, QuestionAnswer } from '@/types/research.types'

interface QuestionFlowProps {
  questions: Question[]
  onComplete: (answers: Record<string, QuestionAnswer>) => void
  onSkipAll?: () => void
}

interface AnsweredQuestionProps {
  question: Question
  answer: QuestionAnswer
}

function AnsweredQuestion({ question, answer }: AnsweredQuestionProps) {
  const formatAnswer = (q: Question, a: QuestionAnswer) => {
    if (a === null) return 'Skipped'
    if (typeof a === 'boolean') return a ? 'Yes' : 'No'
    if (Array.isArray(a)) return a.join(', ')
    if (q.type === 'slider' && 'formatValue' in q && q.formatValue) {
      return q.formatValue(a as number)
    }
    if (q.type === 'number' && typeof a === 'number') {
      const prefix = 'prefix' in q ? q.prefix : ''
      const suffix = 'suffix' in q ? q.suffix : ''
      return `${prefix}${a}${suffix}`
    }
    return String(a)
  }

  return (
    <div className="w-full max-w-2xl mx-auto mb-4 animate-fade-up">
      <div className="flex items-center justify-between rounded-lg border border-border bg-muted px-4 py-3">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground mb-1">{question.question}</p>
          <p className="text-sm font-medium">{formatAnswer(question, answer)}</p>
        </div>
        <div className="ml-4 flex h-6 w-6 items-center justify-center rounded-full bg-foreground">
          <svg
            className="h-4 w-4 text-background"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export function QuestionFlow({ questions, onComplete, onSkipAll }: QuestionFlowProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, QuestionAnswer>>({})
  const [isExiting, setIsExiting] = useState(false)

  const currentQuestion = questions[currentIndex]
  const currentAnswer = answers[currentQuestion.id] ?? null

  const canContinue =
    currentAnswer !== null || !currentQuestion.required

  const handleChange = useCallback(
    (value: QuestionAnswer) => {
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }))
    },
    [currentQuestion.id]
  )

  const advance = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setIsExiting(true)
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1)
        setIsExiting(false)
      }, 340) // cardExit duration
    } else {
      onComplete(answers)
    }
  }, [currentIndex, questions.length, answers, onComplete])

  const handleContinue = useCallback(() => {
    if (!canContinue) return
    advance()
  }, [canContinue, advance])

  const handleSkip = useCallback(() => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: null }))
    advance()
  }, [currentQuestion.id, advance])

  const renderQuestionType = () => {
    const q = currentQuestion
    const value = currentAnswer
    const onChange = handleChange

    switch (q.type) {
      case 'slider':
        return <SliderQuestion question={q} value={value} onChange={onChange} />
      case 'single':
        return <SingleQuestion question={q} value={value} onChange={onChange} />
      case 'multiple':
        return <MultipleQuestion question={q} value={value} onChange={onChange} />
      case 'yes-no':
        return <YesNoQuestion question={q} value={value} onChange={onChange} />
      case 'number':
        return <NumberQuestion question={q} value={value} onChange={onChange} />
      case 'text':
        return <TextQuestion question={q} value={value} onChange={onChange} />
      default:
        return null
    }
  }

  return (
    <div className="py-8">
      {/* Previously answered questions */}
      {questions.slice(0, currentIndex).map((q) => (
        <AnsweredQuestion key={q.id} question={q} answer={answers[q.id]} />
      ))}

      {/* Current question */}
      <QuestionCard
        question={currentQuestion}
        index={currentIndex}
        total={questions.length}
        value={currentAnswer}
        onChange={handleChange}
        onContinue={handleContinue}
        onSkip={handleSkip}
        isExiting={isExiting}
        canContinue={canContinue}
      >
        {renderQuestionType()}
      </QuestionCard>
    </div>
  )
}
