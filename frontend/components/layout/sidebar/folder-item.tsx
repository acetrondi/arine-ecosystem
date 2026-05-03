'use client'

import { useState } from 'react'
import { ChevronRight, Folder, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SessionItem } from './session-item'
import { renameFolder, deleteFolder } from '@/actions/folder.actions'

interface FolderItemProps {
  folder: {
    id: string
    name: string
    sessions: Array<{
      id: string
      title: string
      status: string
      createdAt: Date
    }>
  }
}

export function FolderItem({ folder }: FolderItemProps) {
  const [collapsed, setCollapsed] = useState(false)

  async function handleRename() {
    const name = prompt('New folder name:', folder.name)
    if (!name || name === folder.name) return

    const result = await renameFolder(folder.id, name)
    if (!result.success) {
      alert(result.error)
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete folder "${folder.name}"? Sessions will be moved to root.`)) return

    const result = await deleteFolder(folder.id)
    if (!result.success) {
      alert(result.error)
    }
  }

  return (
    <div>
      <div className="group flex items-center gap-1 rounded-lg px-2 py-1.5 hover:bg-muted">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex flex-1 items-center gap-2"
        >
          <ChevronRight
            className={cn(
              'h-4 w-4 transition-transform',
              !collapsed && 'rotate-90'
            )}
          />
          <Folder className="h-4 w-4 text-muted-foreground" />
          <span className="flex-1 truncate text-sm text-left">{folder.name}</span>
          {folder.sessions.length > 0 && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {folder.sessions.length}
            </Badge>
          )}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 h-6 w-6 flex items-center justify-center rounded hover:bg-muted-foreground/10">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleRename}>Rename</DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-red-600">
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {!collapsed && folder.sessions.length > 0 && (
        <div className="ml-6 mt-1 space-y-1">
          {folder.sessions.map((session) => (
            <SessionItem key={session.id} session={session} />
          ))}
        </div>
      )}
    </div>
  )
}
