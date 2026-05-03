import { redirect } from 'next/navigation'

export default function DashboardPage() {
  // For now, redirect to a mock session for UI development
  redirect('/dashboard/s1')
}
