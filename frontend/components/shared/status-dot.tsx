import { cn } from '@/lib/utils'

interface StatusDotProps {
  status: 'pending' | 'questioning' | 'running' | 'completed' | 'failed'
  className?: string
}

export function StatusDot({ status, className }: StatusDotProps) {
  return (
    <div
      className={cn(
        'h-2 w-2 rounded-full',
        {
          'bg-muted-foreground/50': status === 'pending',
          'bg-muted-foreground': status === 'questioning',
          'bg-foreground animate-pulse': status === 'running',
          'bg-foreground': status === 'completed',
          'bg-muted-foreground/70': status === 'failed',
        },
        className
      )}
    />
  )
}
