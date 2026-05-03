'use client'

interface MemoryBannerProps {
  timestamp?: string
  budget?: string
  category?: string
  onEdit?: () => void
}

export function MemoryBanner({
  timestamp = 'Tue 4:32pm',
  budget = '₹50k',
  category = 'dry fruits',
  onEdit
}: MemoryBannerProps) {
  return (
    <div className="mx-4 mb-3.5 flex items-center gap-2.5 px-3 py-2.5 bg-[var(--accent-tint)] border border-dashed border-[color-mix(in_oklch,var(--accent)_30%,transparent)] rounded-md text-[12px] text-muted-foreground">
      <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0"></span>
      <span className="flex-1">
        Continuing from <b className="text-foreground">{timestamp}</b> — budget{' '}
        <b className="text-foreground">{budget}</b>, category{' '}
        <b className="text-foreground">{category}</b>.
      </span>
      <button
        onClick={onEdit}
        className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
      >
        edit ✎
      </button>
    </div>
  )
}
