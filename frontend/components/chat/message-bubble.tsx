'use client'

interface MessageBubbleProps {
  role: 'USER' | 'ASSISTANT'
  content: string
  timestamp?: Date
}

export function MessageBubble({ role, content, timestamp }: MessageBubbleProps) {
  return (
    <div className={role === 'USER' ? 'flex justify-end' : 'flex justify-start'}>
      <div
        className={`max-w-[80%] rounded-lg p-3 ${
          role === 'USER' ? 'bg-foreground text-background' : 'bg-muted'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{content}</p>
        {timestamp && (
          <p className="text-xs mt-1 opacity-60">
            {timestamp.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>
    </div>
  )
}
