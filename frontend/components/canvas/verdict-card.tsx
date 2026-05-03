'use client'

interface VerdictCardProps {
  verdict: 'GO' | 'WAIT' | 'NO'
  reasoning: string
  keyTakeaways: string[]
}

export function VerdictCard({ verdict, reasoning, keyTakeaways }: VerdictCardProps) {
  return (
    <div className="rounded-[10px] border border-border bg-card p-3.5">
      <div className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider mb-1.5">
        Final Verdict
      </div>
      <div className="flex items-baseline gap-2 mb-3.5">
        <div
          className="font-['Fraunces'] text-[30px] font-medium leading-none italic"
          style={{
            letterSpacing: '-0.02em',
            color: verdict === 'GO' ? 'var(--good)' : verdict === 'WAIT' ? 'var(--warn)' : 'var(--bad)',
          }}
        >
          {verdict}
        </div>
        {verdict === 'GO' && <span className="text-[20px]">↗</span>}
      </div>
      <div className="text-[11px] text-muted-foreground mt-3.5">
        {reasoning}
      </div>
    </div>
  )
}

export function KeyTakeaway({ takeaways }: { takeaways: string[] }) {
  return (
    <div className="rounded-[10px] bg-[oklch(0.98_0.015_55)] border border-[color-mix(in_oklch,oklch(0.61_0.14_38)_20%,transparent)] p-3.5">
      <div className="flex items-center gap-1.5 text-[10px] text-[oklch(0.45_0.12_35)] font-mono uppercase tracking-wider mb-2.5">
        <span className="text-primary">✦</span>
        Key takeaway
      </div>
      <ul className="space-y-1 list-none p-0 m-0">
        {takeaways.map((takeaway, i) => (
          <li key={i} className="relative pl-5 text-[12.5px] text-muted-foreground leading-relaxed">
            <span className="absolute left-0 top-0 text-[11px] font-bold text-primary">✓</span>
            {takeaway}
          </li>
        ))}
      </ul>
    </div>
  )
}
