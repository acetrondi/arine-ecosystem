import type { Complaint } from '@/types/canvas.types'

interface ComplaintsProps {
  complaints: Complaint[]
}

export function Complaints({ complaints }: ComplaintsProps) {
  return (
    <div className="rounded-lg border border-border bg-background p-6">
      <h3 className="text-lg font-semibold mb-4">Customer Pain Points</h3>
      <div className="space-y-3">
        {complaints.map((complaint, index) => (
          <div key={index} className="p-4 rounded-lg border border-border">
            <div className="flex items-start justify-between mb-2">
              <p className="flex-1 text-sm">{complaint.text}</p>
              <span className="ml-4 text-xs text-muted-foreground whitespace-nowrap">
                {complaint.frequency}x mentioned
              </span>
            </div>
            <div className="text-xs text-muted-foreground">{complaint.source}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
