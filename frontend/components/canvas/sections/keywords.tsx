import type { Keyword } from '@/types/canvas.types'

interface KeywordsProps {
  keywords: Keyword[]
}

export function Keywords({ keywords }: KeywordsProps) {
  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 30) return 'text-foreground'
    if (difficulty < 60) return 'text-muted-foreground'
    return 'text-muted-foreground/70'
  }

  return (
    <div className="rounded-lg border border-border bg-background p-6">
      <h3 className="text-lg font-semibold mb-4">SEO Keywords</h3>
      <div className="space-y-2">
        {keywords.map((keyword, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 rounded-lg border border-border"
          >
            <div className="flex-1">
              <div className="font-medium text-sm mb-1">{keyword.keyword}</div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{keyword.volume.toLocaleString()} searches/mo</span>
                <span>CPC: ₹{keyword.cpc.toFixed(2)}</span>
              </div>
            </div>
            <div className="ml-4 text-right">
              <div className="text-xs text-muted-foreground mb-1">Difficulty</div>
              <div className={`text-lg font-bold ${getDifficultyColor(keyword.difficulty)}`}>
                {keyword.difficulty}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
