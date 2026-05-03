'use client'

import { useState } from 'react'

interface Session {
  id: string
  title: string
  userName: string
  status: 'COMPLETED' | 'RUNNING' | 'FAILED' | 'PENDING'
  subtasks: string
  duration: string
  createdAt: string
  apiCost: string
}

const MOCK_SESSIONS: Session[] = [
  { id: 's001', title: 'Dry fruits - going online', userName: 'Aarav K.', status: 'COMPLETED', subtasks: '8/8', duration: '4m 12s', createdAt: '2026-05-03 10:42', apiCost: 'Rs 18.40' },
  { id: 's002', title: 'Organic skincare competitors', userName: 'Priya S.', status: 'RUNNING', subtasks: '5/8', duration: '2m 34s', createdAt: '2026-05-03 10:38', apiCost: 'Rs 12.20' },
  { id: 's003', title: 'Premium saffron gift boxes', userName: 'Aarav K.', status: 'COMPLETED', subtasks: '8/8', duration: '3m 48s', createdAt: '2026-05-03 09:15', apiCost: 'Rs 16.80' },
  { id: 's004', title: 'Rs 50k validation - pet products', userName: 'Deepa T.', status: 'COMPLETED', subtasks: '8/8', duration: '4m 01s', createdAt: '2026-05-03 08:22', apiCost: 'Rs 17.60' },
  { id: 's005', title: 'Handmade jewellery margin calc', userName: 'Vikram J.', status: 'COMPLETED', subtasks: '8/8', duration: '3m 55s', createdAt: '2026-05-03 07:10', apiCost: 'Rs 15.20' },
  { id: 's006', title: 'FSSAI requirements - pickles', userName: 'Neha R.', status: 'FAILED', subtasks: '6/8', duration: '5m 22s', createdAt: '2026-05-03 06:45', apiCost: 'Rs 14.00' },
  { id: 's007', title: 'Tea brand market sizing', userName: 'Sanya K.', status: 'COMPLETED', subtasks: '8/8', duration: '3m 30s', createdAt: '2026-05-02 22:18', apiCost: 'Rs 16.40' },
  { id: 's008', title: 'Budget laptop accessories', userName: 'Rahul M.', status: 'PENDING', subtasks: '0/8', duration: '-', createdAt: '2026-05-03 10:41', apiCost: 'Rs 0.00' },
]

export default function AdminSessionsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  const filtered = statusFilter === 'ALL' ? MOCK_SESSIONS : MOCK_SESSIONS.filter((s) => s.status === statusFilter)

  const statusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return { bg: 'color-mix(in oklch, oklch(0.62 0.10 145) 15%, white)', text: 'oklch(0.62 0.10 145)' }
      case 'RUNNING': return { bg: 'color-mix(in oklch, oklch(0.61 0.14 38) 15%, white)', text: 'oklch(0.45 0.12 35)' }
      case 'FAILED': return { bg: 'color-mix(in oklch, oklch(0.58 0.16 25) 15%, white)', text: 'oklch(0.58 0.16 25)' }
      case 'PENDING': return { bg: 'oklch(0.95 0.015 45)', text: 'oklch(0.52 0.01 35)' }
      default: return { bg: 'var(--muted)', text: 'var(--muted-foreground)' }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-normal italic mb-1">Sessions</h1>
        <p className="text-[13px] text-muted-foreground font-mono">Research sessions - sub-task status - cost tracking</p>
      </div>

      <div className="flex items-center gap-1">
        {['ALL', 'COMPLETED', 'RUNNING', 'FAILED', 'PENDING'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 text-[11px] font-mono rounded-md border transition-colors ${
              statusFilter === s
                ? 'bg-foreground text-background border-foreground'
                : 'bg-card text-muted-foreground border-border hover:border-foreground/30'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="rounded-[10px] border border-border bg-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Session</th>
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">User</th>
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Status</th>
              <th className="text-center px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Sub-tasks</th>
              <th className="text-right px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Duration</th>
              <th className="text-right px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Cost</th>
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Started</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((session) => {
              const sc = statusColor(session.status)
              const done = parseInt(session.subtasks.split('/')[0])
              return (
                <tr key={session.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="text-[13px] font-medium">{session.title}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{session.id}</div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px]">{session.userName}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded inline-flex items-center gap-1.5"
                      style={{ background: sc.bg, color: sc.text }}
                    >
                      {session.status === 'RUNNING' && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                      {session.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className="font-mono text-[12px]">{session.subtasks}</span>
                    <div className="flex gap-0.5 mt-1.5 justify-center">
                      {Array.from({ length: 8 }, (_, i) => {
                        const isFailed = session.status === 'FAILED' && i >= done
                        return (
                          <div
                            key={i}
                            className="h-1 w-3 rounded-sm"
                            style={{
                              background: i < done
                                ? 'oklch(0.62 0.10 145)'
                                : isFailed
                                ? 'oklch(0.58 0.16 25)'
                                : 'oklch(0.91 0.015 45)',
                            }}
                          />
                        )
                      })}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-[12px] text-muted-foreground">{session.duration}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-[12px]">{session.apiCost}</td>
                  <td className="px-5 py-3.5 text-[12px] text-muted-foreground font-mono">{session.createdAt}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
