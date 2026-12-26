import type { SessionUser } from '@/domain/auth/user.types'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { canReview, isAdmin } from '@/domain/auth/permissions'
import { env } from '@/server/config/env'
import { container } from '@/server/container'
import { AppError } from '@/server/errors/app-error'
import {
  createSessionToken,
  readSessionToken,
  SESSION_COOKIE,
  SESSION_DURATION_IN_SECONDS,
} from './session-token'

export async function startSession(userId: string) {
  ;(await cookies()).set(SESSION_COOKIE, await createSessionToken(userId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
    maxAge: SESSION_DURATION_IN_SECONDS,
  })
}

export async function endSession() {
  ;(await cookies()).delete(SESSION_COOKIE)
}

const getPhotoUrl = (photo: { updatedAt: Date } | null) =>
  photo ? `/api/perfil/foto?v=${photo.updatedAt.getTime()}` : null

const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const userId = await readSessionToken(
    (await cookies()).get(SESSION_COOKIE)?.value,
  )
  const user = userId && (await container.users.findById(userId))
  if (!user) return null

  const { id, name, givenName, email, jobTitle, role, photo, editableForms } =
    user
  return {
    id,
    name,
    givenName,
    email,
    jobTitle,
    role,
    formIds: editableForms.map(({ formId }) => formId),
    photoUrl: getPhotoUrl(photo),
  }
})

export async function requirePageUser() {
  return (await getCurrentUser()) ?? redirect('/login')
}

export async function requireApiUser() {
  const user = await getCurrentUser()
  if (!user) throw new AppError(401, 'Sua sessão expirou. Entre novamente.')
  return user
}

async function requirePageAccess(hasAccess: (user: SessionUser) => boolean) {
  const user = await requirePageUser()
  return hasAccess(user) ? user : redirect('/dashboard')
}

export const requirePageAdmin = () => requirePageAccess(isAdmin)
export const requirePageReviewer = () => requirePageAccess(canReview)

export async function requireApiAdmin() {
  const user = await requireApiUser()
  if (!isAdmin(user))
    throw new AppError(403, 'Só a administração pode fazer isso.')
  return user
}
