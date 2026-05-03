'use client'

import { Logo } from '@/components/shared/logo'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useUIStore } from '@/stores/ui.store'

export function SidebarHeader() {
  const { openModal } = useUIStore()

  return (
    <div className="border-b border-border p-4 space-y-3">
      <Logo showVersion />
      <Button
        onClick={() => openModal('new-research')}
        className="w-full"
      >
        <Plus className="mr-2 h-4 w-4" />
        New research
      </Button>
    </div>
  )
}
