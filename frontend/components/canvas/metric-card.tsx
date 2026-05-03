'use client'

import { Sparkline } from './sparkline'
import type { MetricCard as MetricCardType } from '@/types/canvas.types'

interface MetricCardProps {
  data: MetricCardType
}

export function MetricCard({ data }: MetricCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 70) return 'var(--good)'
    if (score >= 40) return 'var(--warn)'
    return 'var(--ink-3)'
  }

  return (
    <div className="rounded-[10px] border border-border bg-card p-3.5">
      <div className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider mb-1.5">
        {data.label}
      </div>
      <div className="flex items-baseline gap-1 mb-1.5">
        <div
          className="font-['Fraunces'] text-[30px] font-medium leading-none"
          style={{ letterSpacing: '-0.02em', color: getScoreColor(data.score) }}
        >
          {data.score}
        </div>
        <span className="text-[13px] text-muted-foreground font-mono">/100</span>
      </div>
      {data.trend && data.trend.length > 0 && (
        <Sparkline data={data.trend} color={getScoreColor(data.score)} height={26} className="my-1.5" />
      )}
      {data.descriptor && (
        <div className="text-[11px] text-muted-foreground">{data.descriptor}</div>
      )}
    </div>
  )
}
