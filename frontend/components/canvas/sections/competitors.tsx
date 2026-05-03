import { formatINR } from '@/lib/utils'
import type { Competitor } from '@/types/canvas.types'

interface CompetitorsProps {
  competitors: Competitor[]
}

export function Competitors({ competitors }: CompetitorsProps) {
  return (
    <div className="rounded-lg border border-border bg-background p-6">
      <h3 className="text-lg font-semibold mb-4">Top Competitors</h3>
      <div className="space-y-3">
        {competitors.map((competitor, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className="font-semibold">{competitor.name}</span>
                <span className="text-xs text-muted-foreground px-2 py-0.5 rounded bg-muted">
                  {competitor.platform}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{formatINR(competitor.price)}</span>
                <span>⭐ {competitor.rating.toFixed(1)}</span>
                <span>{competitor.reviews.toLocaleString()} reviews</span>
              </div>
            </div>
            {competitor.url && (
              <a
                href={competitor.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-4 text-xs text-muted-foreground hover:text-foreground"
              >
                View →
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
