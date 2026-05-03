'use client'

import { MetricCard } from './metric-card'
import { VerdictCard, KeyTakeaway } from './verdict-card'
import { MarketOverview } from './sections/market-overview'
import { Competitors } from './sections/competitors'
import { Keywords } from './sections/keywords'
import { Complaints } from './sections/complaints'
import { Suppliers } from './sections/suppliers'
import { ProductIdeas } from './sections/product-ideas'
import { SectionSkeleton, MetricSkeleton, VerdictSkeleton } from './skeletons/section-skeleton'
import type { CanvasData } from '@/types/canvas.types'

interface CanvasPanelProps {
  data?: CanvasData | null
  isLoading?: boolean
}

export function CanvasPanel({ data, isLoading = false }: CanvasPanelProps) {
  if (!data && !isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-6 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold">Research Canvas</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Start a conversation in the chat panel to begin your research. Results will appear here as they come in.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-[var(--canvas)]" data-canvas-ready={!isLoading && !!data}>
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-baseline justify-between mb-1">
          <h3 className="font-['Fraunces'] italic text-[26px] font-normal" style={{ letterSpacing: '-0.015em' }}>
            Research Canvas
          </h3>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-[13px] border border-border rounded-md bg-card hover:bg-muted transition-colors">
              Export PDF
            </button>
            <button className="px-3 py-1.5 text-[13px] border border-border rounded-md bg-card hover:bg-muted transition-colors">
              Share
            </button>
          </div>
        </div>
        <div className="text-[12px] text-muted-foreground font-mono mb-6">
          Generated today · Phase I Research
        </div>

        {/* Score Cards (5 columns: 4 metrics + 1 verdict) */}
        <div className="grid grid-cols-5 gap-2.5">
          {isLoading ? (
            <>
              <MetricSkeleton />
              <MetricSkeleton />
              <MetricSkeleton />
              <MetricSkeleton />
              <MetricSkeleton />
            </>
          ) : data ? (
            <>
              <MetricCard data={data.demandScore} />
              <MetricCard data={data.competitionScore} />
              <MetricCard data={data.gapOpportunity} />
              <MetricCard data={data.executionScore} />
              {data.finalVerdict && (
                <VerdictCard
                  verdict={data.finalVerdict.verdict}
                  reasoning={data.finalVerdict.reasoning}
                  keyTakeaways={data.finalVerdict.keyTakeaways}
                />
              )}
            </>
          ) : null}
        </div>

        {/* Key Takeaway */}
        {!isLoading && data?.finalVerdict && (
          <KeyTakeaway takeaways={data.finalVerdict.keyTakeaways} />
        )}

        {/* Market Overview */}
        {isLoading ? (
          <SectionSkeleton />
        ) : data?.marketOverview ? (
          <MarketOverview {...data.marketOverview} />
        ) : null}

        {/* Two-column sections */}
        <div className="grid grid-cols-2 gap-6">
          {/* Competitors */}
          {isLoading ? (
            <SectionSkeleton />
          ) : data?.competitors && data.competitors.length > 0 ? (
            <Competitors competitors={data.competitors} />
          ) : null}

          {/* Keywords */}
          {isLoading ? (
            <SectionSkeleton />
          ) : data?.keywords && data.keywords.length > 0 ? (
            <Keywords keywords={data.keywords} />
          ) : null}
        </div>

        {/* Complaints */}
        {isLoading ? (
          <SectionSkeleton />
        ) : data?.complaints && data.complaints.length > 0 ? (
          <Complaints complaints={data.complaints} />
        ) : null}

        {/* Two-column sections */}
        <div className="grid grid-cols-2 gap-6">
          {/* Suppliers */}
          {isLoading ? (
            <SectionSkeleton />
          ) : data?.suppliers && data.suppliers.length > 0 ? (
            <Suppliers suppliers={data.suppliers} />
          ) : null}

          {/* Product Ideas */}
          {isLoading ? (
            <SectionSkeleton />
          ) : data?.productIdeas && data.productIdeas.length > 0 ? (
            <ProductIdeas ideas={data.productIdeas} />
          ) : null}
        </div>
      </div>
    </div>
  )
}
