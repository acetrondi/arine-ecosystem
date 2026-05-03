'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUIStore } from '@/stores/ui.store'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

export function NewResearchModal() {
  const { activeModal, closeModal } = useUIStore()
  const [idea, setIdea] = useState('')
  const router = useRouter()

  const isOpen = activeModal === 'new-research'

  const handleStart = () => {
    if (!idea.trim()) return

    const sessionId = `s${Date.now()}`
    closeModal()
    setIdea('')
    router.push(`/${sessionId}`)
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-['Fraunces'] italic font-medium text-lg">
            New Research
          </DialogTitle>
          <DialogDescription>
            Describe the product idea you want to research. We&apos;ll analyze the market, competition, and more.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleStart()
          }}
          className="space-y-4 pt-2"
        >
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              Product Idea
            </label>
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="E.g., Premium saffron gift boxes for festive season..."
              className="w-full border border-border rounded-md px-3 py-2.5 text-[13px] bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 resize-none h-24"
              autoFocus
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                closeModal()
                setIdea('')
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!idea.trim()}>
              Start Research
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
