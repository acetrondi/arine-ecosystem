'use client'

interface ChatEmptyProps {
  onPick?: (text: string) => void
}

const SUGGESTIONS = [
  { ic: '₹', text: '₹50k hai, kya bechun online?' },
  { ic: '◐', text: 'Dry fruits wholesale ko online le jaana hai — kahaan se start karoon?' },
  { ic: '✦', text: 'Is selling handmade jewellery on Instagram worth it in 2025?' },
  { ic: '%', text: 'Buy ₹180 / sell ₹599 — kitna profit banega per unit?' },
  { ic: '⚖', text: 'Homemade pickles bechne ke liye FSSAI chahiye kya?' },
]

export function ChatEmpty({ onPick }: ChatEmptyProps) {
  return (
    <div className="flex flex-col justify-center h-full px-4">
      <h1 className="text-[32px] font-normal italic leading-tight mb-2">
        Namaste, Aarav.
      </h1>
      <div className="text-[13px] text-muted-foreground mb-6">
        Pick something to research, or type your own —
      </div>
      <div className="flex flex-col gap-1.5">
        {SUGGESTIONS.map((s, i) => (
          <button
            key={i}
            onClick={() => onPick?.(s.text)}
            className="flex items-center gap-2.5 px-3 py-2.5 border border-border rounded-md bg-card text-[13px] text-muted-foreground text-left hover:border-primary hover:text-foreground transition-all"
          >
            <span className="text-muted-foreground flex-shrink-0">{s.ic}</span>
            <span>{s.text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
