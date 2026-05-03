export function SectionSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-background p-6 animate-pulse">
      <div className="h-6 w-40 bg-muted rounded mb-4" />
      <div className="space-y-3">
        <div className="h-20 bg-muted rounded" />
        <div className="h-20 bg-muted rounded" />
        <div className="h-20 bg-muted rounded" />
      </div>
    </div>
  )
}

export function MetricSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-background p-6 animate-pulse">
      <div className="h-12 w-16 bg-muted rounded mb-2" />
      <div className="h-4 w-32 bg-muted rounded" />
    </div>
  )
}

export function VerdictSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-muted p-8 animate-pulse">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-background" />
        <div>
          <div className="h-8 w-24 bg-background rounded mb-2" />
          <div className="h-4 w-32 bg-background rounded" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-background rounded" />
        <div className="h-4 bg-background rounded" />
        <div className="h-4 w-3/4 bg-background rounded" />
      </div>
    </div>
  )
}
