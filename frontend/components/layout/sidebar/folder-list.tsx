'use client'

import { useState } from 'react'
import { FolderItem } from './folder-item'
import { Button } from '@/components/ui/button'
import { Plus, Folder } from 'lucide-react'
import { createFolder } from '@/actions/folder.actions'
import { EmptyState } from '@/components/shared/empty-state'

interface FolderListProps {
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
}

export function FolderList({ folders }: FolderListProps) {
  const [creating, setCreating] = useState(false)

  async function handleCreateFolder() {
    const name = prompt('Folder name:')
    if (!name) return

    setCreating(true)
    const result = await createFolder(name)
    setCreating(false)

    if (!result.success) {
      alert(result.error)
    }
  }

  if (folders.length === 0) {
    return (
      <EmptyState
        icon={<Folder className="h-6 w-6" />}
        title="No folders yet"
        description="Create a folder to organize your research sessions"
        action={
          <Button
            size="sm"
            variant="outline"
            onClick={handleCreateFolder}
            disabled={creating}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create folder
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-2 py-1">
        <span className="text-xs font-semibold uppercase text-muted-foreground">
          Folders
        </span>
        <Button
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0"
          onClick={handleCreateFolder}
          disabled={creating}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {folders.map((folder) => (
        <FolderItem key={folder.id} folder={folder} />
      ))}
    </div>
  )
}
