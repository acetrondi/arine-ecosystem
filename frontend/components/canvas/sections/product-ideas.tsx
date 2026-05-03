import { formatINR } from '@/lib/utils'
import type { ProductIdea } from '@/types/canvas.types'

interface ProductIdeasProps {
  ideas: ProductIdea[]
}

export function ProductIdeas({ ideas }: ProductIdeasProps) {
  return (
    <div className="rounded-lg border border-border bg-background p-6">
      <h3 className="text-lg font-semibold mb-4">Product Ideas</h3>
      <div className="space-y-4">
        {ideas.map((idea, index) => (
          <div key={index} className="p-4 rounded-lg border border-border">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold flex-1">{idea.title}</h4>
              <span className="ml-4 text-sm font-medium whitespace-nowrap">
                {formatINR(idea.estimatedPrice)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{idea.description}</p>
            <div className="flex items-start gap-2 text-sm">
              <span className="text-xs text-muted-foreground">⚡</span>
              <span className="flex-1 text-muted-foreground">{idea.differentiator}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
