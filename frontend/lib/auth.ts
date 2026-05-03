import { createClient } from './supabase/server'
import { prisma } from './prisma'

export interface CurrentUser {
  id: string
  supabaseId: string
  email: string
  name: string | null
  role: 'USER' | 'ADMIN'
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Find or create user in our database
  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    select: {
      id: true,
      supabaseId: true,
      email: true,
      name: true,
      role: true,
    },
  })

  if (!dbUser) {
    // Create user if not exists
    const newUser = await prisma.user.create({
      data: {
        supabaseId: user.id,
        email: user.email!,
        name: user.user_metadata?.name || null,
      },
      select: {
        id: true,
        supabaseId: true,
        email: true,
        name: true,
        role: true,
      },
    })
    return newUser
  }

  return dbUser
}
