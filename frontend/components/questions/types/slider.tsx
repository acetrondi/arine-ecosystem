'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { SliderQuestion as SliderQuestionType, QuestionAnswer } from '@/types/research.types'

interface SliderQuestionProps {
  question: SliderQuestionType
  value: QuestionAnswer
  onChange: (value: QuestionAnswer) => void
}

export function SliderQuestion({ question, value, onChange }: SliderQuestionProps) {
  const currentValue = (value as number) ?? question.defaultValue ?? question.min
  const [localValue, setLocalValue] = useState(currentValue)
  const [isDragging, setIsDragging] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setLocalValue(currentValue)
  }, [currentValue])

  useEffect(() => {
    if (value === null || value === undefined) {
      onChange(currentValue)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const percentage = ((localValue - question.min) / (question.max - question.min)) * 100

  const formatDisplay = useCallback((val: number) => {
    if (question.formatValue) return question.formatValue(val)
    return `${question.prefix || ''}${val.toLocaleString('en-IN')}${question.suffix || ''}`
  }, [question])

  const formatLabel = useCallback((val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`
    if (val >= 1000) return `₹${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}K`
    return `₹${val}`
  }, [])

  const updateValue = useCallback((clientX: number) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const raw = question.min + pct * (question.max - question.min)
    const stepped = Math.round(raw / question.step) * question.step
    const clamped = Math.max(question.min, Math.min(question.max, stepped))
    setLocalValue(clamped)
    onChange(clamped)
  }, [question.min, question.max, question.step, onChange])

  useEffect(() => {
    if (!isDragging) return
    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      updateValue(clientX)
    }
    const handleUp = () => setIsDragging(false)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
    window.addEventListener('touchmove', handleMove)
    window.addEventListener('touchend', handleUp)
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
      window.removeEventListener('touchmove', handleMove)
      window.removeEventListener('touchend', handleUp)
    }
  }, [isDragging, updateValue])

  const presets = generatePresets(question.min, question.max, question.step)

  return (
    <div className="space-y-8">
      {/* Value display */}
      <div className="text-center space-y-1">
        <div className="font-['Fraunces'] italic text-[42px] leading-none font-medium text-foreground tracking-tight">
          {formatDisplay(localValue)}
        </div>
        <div className="text-[12px] text-muted-foreground font-mono uppercase tracking-wider">
          selected budget
        </div>
      </div>

      {/* Custom slider track */}
      <div className="px-1">
        <div
          ref={trackRef}
          className="relative h-12 flex items-center cursor-pointer select-none"
          onMouseDown={(e) => {
            setIsDragging(true)
            updateValue(e.clientX)
          }}
          onTouchStart={(e) => {
            setIsDragging(true)
            updateValue(e.touches[0].clientX)
          }}
        >
          {/* Track background */}
          <div className="absolute inset-x-0 h-2 rounded-full bg-border" />

          {/* Track fill */}
          <div
            className="absolute left-0 h-2 rounded-full transition-[width] duration-75"
            style={{
              width: `${percentage}%`,
              background: 'oklch(0.61 0.14 38)',
            }}
          />

          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((pct) => (
            <div
              key={pct}
              className="absolute top-1/2 -translate-y-1/2 w-1 h-1 rounded-full"
              style={{
                left: `${pct}%`,
                backgroundColor: pct <= percentage
                  ? 'oklch(0.61 0.14 38 / 0.5)'
                  : 'oklch(0.52 0.01 35 / 0.25)',
              }}
            />
          ))}

          {/* Thumb */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10"
            style={{ left: `${percentage}%` }}
          >
            <div
              className={`
                w-7 h-7 rounded-full border-[3px] border-white
                shadow-[0_1px_4px_rgba(0,0,0,0.15),0_4px_12px_rgba(0,0,0,0.1)]
                transition-transform duration-150
                ${isDragging ? 'scale-110' : 'hover:scale-105'}
              `}
              style={{ backgroundColor: 'oklch(0.61 0.14 38)' }}
            />
          </div>
        </div>

        {/* Min/Max labels */}
        <div className="flex justify-between mt-1">
          <span className="text-[11px] font-mono text-muted-foreground">
            {question.minLabel || formatLabel(question.min)}
          </span>
          {question.midLabel && (
            <span className="text-[11px] font-mono text-muted-foreground">
              {question.midLabel}
            </span>
          )}
          <span className="text-[11px] font-mono text-muted-foreground">
            {question.maxLabel || formatLabel(question.max)}
          </span>
        </div>
      </div>

      {/* Quick-pick presets */}
      <div className="flex flex-wrap gap-2 justify-center">
        {presets.map((preset) => {
          const isActive = localValue === preset
          return (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setLocalValue(preset)
                onChange(preset)
              }}
              className={`
                px-3.5 py-1.5 rounded-full text-[12px] font-mono
                transition-all duration-150 border
                ${isActive
                  ? 'bg-foreground text-background border-foreground'
                  : 'bg-transparent text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground'
                }
              `}
            >
              {formatLabel(preset)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function generatePresets(min: number, max: number, step: number): number[] {
  const range = max - min
  const targets = [0, 0.1, 0.25, 0.5, 0.75, 1]
  const presets = targets.map((t) => {
    const raw = min + t * range
    return Math.round(raw / step) * step
  })
  return [...new Set(presets)].filter((v) => v >= min && v <= max)
}
