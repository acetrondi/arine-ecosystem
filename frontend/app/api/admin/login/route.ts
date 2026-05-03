import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { username, password } = body

  const validUsername = process.env.ADMIN_USERNAME
  const validPassword = process.env.ADMIN_PASSWORD

  if (!validUsername || !validPassword) {
    return NextResponse.json(
      { success: false, error: 'Admin credentials not configured' },
      { status: 500 }
    )
  }

  const usernameMatch = crypto.timingSafeEqual(
    Buffer.from(username),
    Buffer.from(validUsername)
  )
  const passwordMatch = crypto.timingSafeEqual(
    Buffer.from(password),
    Buffer.from(validPassword)
  )

  if (!usernameMatch || !passwordMatch) {
    return NextResponse.json(
      { success: false, error: 'Invalid credentials' },
      { status: 401 }
    )
  }

  const token = crypto.randomBytes(32).toString('hex')

  const cookieStore = await cookies()
  cookieStore.set('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 hours
  })

  // Store token hash in a cookie so we can verify it server-side without a DB
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
  cookieStore.set('admin_token_hash', tokenHash, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  })

  return NextResponse.json({ success: true })
}
