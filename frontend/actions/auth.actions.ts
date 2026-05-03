'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/types/api.types'

export async function signUp(
  email: string,
  password: string,
  name?: string
): Promise<ActionResult<void>> {
  try {
    const supabase = await createClient()

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name || null,
        },
      },
    })

    if (error) {
      return {
        success: false,
        error: error.message,
        code: 'SIGNUP_FAILED',
      }
    }

    return { success: true, data: undefined }
  } catch (error) {
    console.error('[signUp]', error)
    return {
      success: false,
      error: 'Failed to sign up',
      code: 'INTERNAL_ERROR',
    }
  }
}

export async function signIn(
  email: string,
  password: string
): Promise<ActionResult<void>> {
  try {
    const supabase = await createClient()

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return {
        success: false,
        error: error.message,
        code: 'SIGNIN_FAILED',
      }
    }

    revalidatePath('/', 'layout')
    return { success: true, data: undefined }
  } catch (error) {
    console.error('[signIn]', error)
    return {
      success: false,
      error: 'Failed to sign in',
      code: 'INTERNAL_ERROR',
    }
  }
}

export async function signOut(): Promise<ActionResult<void>> {
  try {
    const supabase = await createClient()

    const { error } = await supabase.auth.signOut()

    if (error) {
      return {
        success: false,
        error: error.message,
        code: 'SIGNOUT_FAILED',
      }
    }

    revalidatePath('/', 'layout')
    redirect('/login')
  } catch (error) {
    console.error('[signOut]', error)
    return {
      success: false,
      error: 'Failed to sign out',
      code: 'INTERNAL_ERROR',
    }
  }
}
