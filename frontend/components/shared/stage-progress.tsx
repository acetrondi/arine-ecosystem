import { cn } from '@/lib/utils'

const stages = [
  { id: 1, label: 'Understanding' },
  { id: 2, label: 'Researching' },
  { id: 3, label: 'Analyzing' },
  { id: 4, label: 'Reporting' },
]

interface StageProgressProps {
  currentStage: number
  className?: string
}

export function StageProgress({ currentStage, className }: StageProgressProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {stages.map((stage, index) => (
        <div key={stage.id} className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div
              className={cn(
                'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                currentStage >= stage.id
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {stage.id.toString().padStart(2, '0')}
            </div>
            <span
              className={cn(
                'text-sm font-medium',
                currentStage >= stage.id
                  ? 'text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              {stage.label}
            </span>
          </div>
          {index < stages.length - 1 && (
            <div
              className={cn(
                'h-px w-8',
                currentStage > stage.id ? 'bg-foreground' : 'bg-muted'
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}
