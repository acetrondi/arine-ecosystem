'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { Errors } from '@/lib/errors'
import type { ActionResult } from '@/types/api.types'
import type { QuestionAnswer } from '@/types/research.types'

interface ResearchSession {
  id: string
  title: string
  userId: string
  folderId: string | null
  status: string
  createdAt: Date
  updatedAt: Date
}

export async function createSession(
  title: string,
  path: 'IDEA' | 'NICHE',
  folderId?: string | null
): Promise<ActionResult<ResearchSession>> {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        error: Errors.UNAUTHORIZED.message,
        code: Errors.UNAUTHORIZED.code,
      }
    }

    const session = await prisma.researchSession.create({
      data: {
        title,
        userId: user.id,
        path,
        folderId: folderId || null,
        status: 'PENDING',
      },
    })

    revalidatePath('/dashboard')
    return { success: true, data: session }
  } catch (error) {
    console.error('[createSession]', error)
    return {
      success: false,
      error: 'Failed to create session',
    }
  }
}

export async function renameSession(
  id: string,
  title: string
): Promise<ActionResult<ResearchSession>> {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        error: Errors.UNAUTHORIZED.message,
        code: Errors.UNAUTHORIZED.code,
      }
    }

    // Verify ownership
    const existing = await prisma.researchSession.findFirst({
      where: { id, userId: user.id },
    })

    if (!existing) {
      return {
        success: false,
        error: Errors.SESSION_NOT_FOUND.message,
        code: Errors.SESSION_NOT_FOUND.code,
      }
    }

    const session = await prisma.researchSession.update({
      where: { id },
      data: { title },
    })

    revalidatePath('/dashboard')
    return { success: true, data: session }
  } catch (error) {
    console.error('[renameSession]', error)
    return {
      success: false,
      error: 'Failed to rename session',
    }
  }
}

export async function deleteSession(id: string): Promise<ActionResult<void>> {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        error: Errors.UNAUTHORIZED.message,
        code: Errors.UNAUTHORIZED.code,
      }
    }

    // Verify ownership
    const existing = await prisma.researchSession.findFirst({
      where: { id, userId: user.id },
    })

    if (!existing) {
      return {
        success: false,
        error: Errors.SESSION_NOT_FOUND.message,
        code: Errors.SESSION_NOT_FOUND.code,
      }
    }

    await prisma.researchSession.delete({
      where: { id },
    })

    revalidatePath('/dashboard')
    return { success: true, data: undefined }
  } catch (error) {
    console.error('[deleteSession]', error)
    return {
      success: false,
      error: 'Failed to delete session',
    }
  }
}

export async function saveQuestionAnswer(
  sessionId: string,
  questionId: string,
  answer: QuestionAnswer
): Promise<ActionResult<void>> {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        error: Errors.UNAUTHORIZED.message,
        code: Errors.UNAUTHORIZED.code,
      }
    }

    // Verify ownership
    const session = await prisma.researchSession.findFirst({
      where: { id: sessionId, userId: user.id },
    })

    if (!session) {
      return {
        success: false,
        error: Errors.SESSION_NOT_FOUND.message,
        code: Errors.SESSION_NOT_FOUND.code,
      }
    }

    // Get existing answers
    const existingAnswers = (session.questionAnswers as Record<string, QuestionAnswer>) || {}

    // Update with new answer
    await prisma.researchSession.update({
      where: { id: sessionId },
      data: {
        questionAnswers: {
          ...existingAnswers,
          [questionId]: answer,
        },
      },
    })

    return { success: true, data: undefined }
  } catch (error) {
    console.error('[saveQuestionAnswer]', error)
    return {
      success: false,
      error: 'Failed to save answer',
    }
  }
}

export async function updateContextBanner(
  id: string,
  data: {
    budget?: number
    category?: string
    location?: string
  }
): Promise<ActionResult<void>> {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        error: Errors.UNAUTHORIZED.message,
        code: Errors.UNAUTHORIZED.code,
      }
    }

    // Verify ownership
    const existing = await prisma.researchSession.findFirst({
      where: { id, userId: user.id },
    })

    if (!existing) {
      return {
        success: false,
        error: Errors.SESSION_NOT_FOUND.message,
        code: Errors.SESSION_NOT_FOUND.code,
      }
    }

    await prisma.researchSession.update({
      where: { id },
      data,
    })

    revalidatePath(`/dashboard/${id}`)
    return { success: true, data: undefined }
  } catch (error) {
    console.error('[updateContextBanner]', error)
    return {
      success: false,
      error: 'Failed to update context',
    }
  }
}
