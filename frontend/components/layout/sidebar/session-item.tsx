'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { StatusDot } from '@/components/shared/status-dot'
import { Badge } from '@/components/ui/badge'
import { formatRelativeTime } from '@/lib/utils'

interface SessionItemProps {
  session: {
    id: string
    title: string
    status: string
    createdAt: Date
  }
}

export function SessionItem({ session }: SessionItemProps) {
  const pathname = usePathname()
  const isActive = pathname === `/dashboard/${session.id}`
  const isRunning = session.status === 'RUNNING'

  return (
    <Link
      href={`/dashboard/${session.id}`}
      className={cn(
        'flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted',
        isActive && 'bg-muted'
      )}
    >
      <StatusDot status={session.status.toLowerCase() as any} />
      <span className="flex-1 truncate">{session.title}</span>
      {isRunning && (
        <Badge variant="secondary" className="h-5 px-1.5 text-xs">
          R
        </Badge>
      )}
    </Link>
  )
}
