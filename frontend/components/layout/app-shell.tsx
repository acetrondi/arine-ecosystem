'use client'

import { useUIStore } from '@/stores/ui.store'
import { cn } from '@/lib/utils'
import { Sidebar } from './sidebar/sidebar'
import { NewResearchModal } from '@/components/shared/new-research-modal'

interface AppShellProps {
  children: React.ReactNode
  folders: Array<{
    id: string
    name: string
    sessions: Array<{
      id: string
      title: string
      status: string
      createdAt: Date
    }>
  }>
  user: {
    name: string | null
    email: string
    role: string
  }
}

export function AppShell({ children, folders, user }: AppShellProps) {
  const { sidebarCollapsed } = useUIStore()

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar folders={folders} user={user} />
      <main
        className={cn(
          'flex-1 transition-all duration-300',
          sidebarCollapsed ? 'ml-0' : 'ml-60'
        )}
      >
        {children}
      </main>
      <NewResearchModal />
    </div>
  )
}
