'use client'

import { useRouter } from 'next/navigation'

export function AdminLogoutButton() {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="text-[11px] text-muted-foreground hover:text-foreground font-mono transition-colors"
    >
      logout
    </button>
  )
}
