'use client'

import { useUIStore } from '@/stores/ui.store'
import { cn } from '@/lib/utils'
import { SidebarHeader } from './sidebar-header'
import { SidebarFooter } from './sidebar-footer'
import { FolderList } from './folder-list'
import { ChevronRight } from 'lucide-react'

interface SidebarProps {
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

export function Sidebar({ folders, user }: SidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = useUIStore()

  return (
    <>
      {/* Toggle button - always visible */}
      <button
        onClick={toggleSidebar}
        className={cn(
          'fixed left-0 top-1/2 z-50 flex h-12 w-6 -translate-y-1/2 items-center justify-center rounded-r-lg bg-background border border-l-0 border-border shadow-sm transition-all hover:w-7',
          sidebarCollapsed ? 'left-0' : 'left-[240px]'
        )}
      >
        <ChevronRight
          className={cn(
            'h-4 w-4 transition-transform',
            !sidebarCollapsed && 'rotate-180'
          )}
        />
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen border-r border-border bg-background transition-all duration-300',
          sidebarCollapsed ? 'w-0 -translate-x-full' : 'w-60'
        )}
      >
        <div className="flex h-full flex-col overflow-hidden">
          <SidebarHeader />
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <FolderList folders={folders} />
          </div>
          <SidebarFooter user={user} />
        </div>
      </aside>
    </>
  )
}
