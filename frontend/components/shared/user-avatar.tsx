import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  name?: string | null
  email?: string
  className?: string
}

export function UserAvatar({ name, email, className }: UserAvatarProps) {
  const initials = name
    ? name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : email
    ? email[0].toUpperCase()
    : '?'

  return (
    <Avatar className={cn('h-8 w-8', className)}>
      <AvatarFallback className="bg-muted text-foreground text-sm font-medium">
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}
