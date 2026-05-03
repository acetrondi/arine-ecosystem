import { AppShell } from '@/components/layout/app-shell'

// Mock data for UI development
const mockFolders = [
  {
    id: '1',
    name: 'E-commerce Ideas',
    sessions: [
      {
        id: 's1',
        title: 'Premium saffron gift boxes',
        status: 'COMPLETED',
        createdAt: new Date('2026-05-01'),
      },
      {
        id: 's2',
        title: 'Organic skincare line',
        status: 'RUNNING',
        createdAt: new Date('2026-05-02'),
      },
    ],
  },
  {
    id: '2',
    name: 'Health & Wellness',
    sessions: [
      {
        id: 's3',
        title: 'Ayurvedic supplements',
        status: 'COMPLETED',
        createdAt: new Date('2026-04-28'),
      },
    ],
  },
]

const mockUser = {
  name: 'Demo User',
  email: 'demo@arine.so',
  role: 'USER',
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AppShell folders={mockFolders} user={mockUser}>
      {children}
    </AppShell>
  )
}
