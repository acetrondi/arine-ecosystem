'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { Errors } from '@/lib/errors'
import type { ActionResult } from '@/types/api.types'

interface Folder {
  id: string
  name: string
  userId: string
  isAutoNamed: boolean
  createdAt: Date
  updatedAt: Date
}

export async function createFolder(name: string): Promise<ActionResult<Folder>> {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return {
        success: false,
        error: Errors.UNAUTHORIZED.message,
        code: Errors.UNAUTHORIZED.code,
      }
    }

    const folder = await prisma.folder.create({
      data: {
        name,
        userId: user.id,
      },
    })

    revalidatePath('/dashboard')
    return { success: true, data: folder }
  } catch (error) {
    console.error('[createFolder]', error)
    return {
      success: false,
      error: 'Failed to create folder',
    }
  }
}

export async function renameFolder(
  id: string,
  name: string
): Promise<ActionResult<Folder>> {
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
    const existing = await prisma.folder.findFirst({
      where: { id, userId: user.id },
    })

    if (!existing) {
      return {
        success: false,
        error: Errors.FOLDER_NOT_FOUND.message,
        code: Errors.FOLDER_NOT_FOUND.code,
      }
    }

    const folder = await prisma.folder.update({
      where: { id },
      data: { name },
    })

    revalidatePath('/dashboard')
    return { success: true, data: folder }
  } catch (error) {
    console.error('[renameFolder]', error)
    return {
      success: false,
      error: 'Failed to rename folder',
    }
  }
}

export async function deleteFolder(id: string): Promise<ActionResult<void>> {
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
    const existing = await prisma.folder.findFirst({
      where: { id, userId: user.id },
    })

    if (!existing) {
      return {
        success: false,
        error: Errors.FOLDER_NOT_FOUND.message,
        code: Errors.FOLDER_NOT_FOUND.code,
      }
    }

    await prisma.folder.delete({
      where: { id },
    })

    revalidatePath('/dashboard')
    return { success: true, data: undefined }
  } catch (error) {
    console.error('[deleteFolder]', error)
    return {
      success: false,
      error: 'Failed to delete folder',
    }
  }
}

export async function moveSessionToFolder(
  sessionId: string,
  folderId: string | null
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

    // Verify session ownership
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

    // If folderId provided, verify folder ownership
    if (folderId) {
      const folder = await prisma.folder.findFirst({
        where: { id: folderId, userId: user.id },
      })

      if (!folder) {
        return {
          success: false,
          error: Errors.FOLDER_NOT_FOUND.message,
          code: Errors.FOLDER_NOT_FOUND.code,
        }
      }
    }

    await prisma.researchSession.update({
      where: { id: sessionId },
      data: { folderId },
    })

    revalidatePath('/dashboard')
    return { success: true, data: undefined }
  } catch (error) {
    console.error('[moveSessionToFolder]', error)
    return {
      success: false,
      error: 'Failed to move session',
    }
  }
}
