import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showVersion?: boolean
}

export function Logo({ className, showVersion = false }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span className="font-['Fraunces'] italic text-[24px] font-medium text-primary leading-none" style={{ letterSpacing: '-0.01em' }}>
        Arine
      </span>
      <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
      {showVersion && (
        <span className="ml-auto text-[11px] text-muted-foreground font-mono">v0.4</span>
      )}
    </div>
  )
}
