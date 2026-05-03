'use client'

import { useState } from 'react'

interface User {
  id: string
  name: string
  email: string
  role: 'USER' | 'ADMIN'
  sessions: number
  createdAt: string
  lastActive: string
  status: 'active' | 'inactive'
}

const MOCK_USERS: User[] = [
  { id: '1', name: 'Kai (ItsArises)', email: 'kai@arine.so', role: 'ADMIN', sessions: 42, createdAt: '2026-03-15', lastActive: '2 min ago', status: 'active' },
  { id: '2', name: 'Aarav K.', email: 'aarav@dryfruitsjaipur.com', role: 'USER', sessions: 8, createdAt: '2026-04-20', lastActive: '5 min ago', status: 'active' },
  { id: '3', name: 'Priya S.', email: 'priya@glowskin.in', role: 'USER', sessions: 12, createdAt: '2026-04-18', lastActive: '1 hour ago', status: 'active' },
  { id: '4', name: 'Rahul M.', email: 'rahul.m@gmail.com', role: 'USER', sessions: 3, createdAt: '2026-05-02', lastActive: '1 hour ago', status: 'active' },
  { id: '5', name: 'Deepa T.', email: 'deepa.t@petzone.in', role: 'USER', sessions: 15, createdAt: '2026-04-10', lastActive: '2 hours ago', status: 'active' },
  { id: '6', name: 'Vikram J.', email: 'vikram@craftchain.com', role: 'USER', sessions: 6, createdAt: '2026-04-25', lastActive: '3 hours ago', status: 'active' },
  { id: '7', name: 'Neha R.', email: 'neha.r@homefood.co', role: 'USER', sessions: 4, createdAt: '2026-04-30', lastActive: '5 hours ago', status: 'active' },
  { id: '8', name: 'Ankit P.', email: 'ankit.p@outlook.com', role: 'USER', sessions: 1, createdAt: '2026-05-01', lastActive: '2 days ago', status: 'inactive' },
  { id: '9', name: 'Sanya K.', email: 'sanya@teacraft.in', role: 'USER', sessions: 9, createdAt: '2026-04-12', lastActive: '1 day ago', status: 'active' },
  { id: '10', name: 'Mohit D.', email: 'mohit.d@gmail.com', role: 'USER', sessions: 0, createdAt: '2026-05-03', lastActive: 'never', status: 'inactive' },
]

export default function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'USER' | 'ADMIN'>('ALL')

  const filtered = MOCK_USERS.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter
    return matchesSearch && matchesRole
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-normal italic mb-1">Users</h1>
        <p className="text-[13px] text-muted-foreground font-mono">{MOCK_USERS.length} registered · {MOCK_USERS.filter(u => u.status === 'active').length} active</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 max-w-sm border border-border rounded-md px-3 py-2 text-[13px] bg-card focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        />
        <div className="flex gap-1">
          {(['ALL', 'USER', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 text-[11px] font-mono rounded-md border transition-colors ${
                roleFilter === r
                  ? 'bg-foreground text-background border-foreground'
                  : 'bg-card text-muted-foreground border-border hover:border-foreground/30'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-[10px] border border-border bg-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">User</th>
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Role</th>
              <th className="text-right px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Sessions</th>
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Joined</th>
              <th className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Last Active</th>
              <th className="text-right px-5 py-3 text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((user) => (
              <tr key={user.id} className="hover:bg-muted/50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[12px] font-semibold text-secondary-foreground font-['Fraunces'] italic flex-shrink-0">
                      {user.name[0]}
                    </div>
                    <div>
                      <div className="text-[13px] font-medium">{user.name}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded"
                    style={{
                      background: user.role === 'ADMIN' ? 'color-mix(in oklch, oklch(0.61 0.14 38) 15%, white)' : 'var(--bg-2, oklch(0.95 0.015 45))',
                      color: user.role === 'ADMIN' ? 'oklch(0.45 0.12 35)' : 'var(--ink-3, oklch(0.52 0.01 35))',
                    }}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-[13px]">{user.sessions}</td>
                <td className="px-5 py-3.5 text-[12px] text-muted-foreground font-mono">{user.createdAt}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-[oklch(0.62_0.10_145)]' : 'bg-muted-foreground/40'}`} />
                    <span className="text-[12px] text-muted-foreground">{user.lastActive}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button className="text-[11px] text-muted-foreground hover:text-foreground font-mono">
                    view
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
