import { cookies } from 'next/headers'
import crypto from 'crypto'

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get('admin_token')?.value
  const storedHash = cookieStore.get('admin_token_hash')?.value

  if (!token || !storedHash) return false

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

  try {
    return crypto.timingSafeEqual(
      Buffer.from(tokenHash),
      Buffer.from(storedHash)
    )
  } catch {
    return false
  }
}
