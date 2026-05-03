import { Logo } from '@/components/shared/logo'
import { AdminLogin } from '@/components/admin/admin-login'
import { AdminLogoutButton } from '@/components/admin/admin-logout-button'
import { isAdminAuthenticated } from '@/lib/admin-auth'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const authenticated = await isAdminAuthenticated()

  if (!authenticated) {
    return <AdminLogin />
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo />
            <div className="h-5 w-px bg-border" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">Admin</span>
          </div>
          <nav className="flex items-center gap-1">
            <NavLink href="/admin" label="Overview" />
            <NavLink href="/admin/config" label="Config" />
            <NavLink href="/admin/users" label="Users" />
            <NavLink href="/admin/sessions" label="Sessions" />
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-muted-foreground font-mono">kai@arine.so</span>
            <AdminLogoutButton />
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  )
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="px-3 py-1.5 text-[13px] text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
    >
      {label}
    </a>
  )
}
