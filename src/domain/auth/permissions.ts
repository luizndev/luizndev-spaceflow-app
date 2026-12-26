import type { UserAccess } from './user.types'

export const ROLE_LABELS = {
  PROFESSOR: 'Professor',
  EDITOR: 'Editor',
  ADMIN: 'Administrador',
}
export type Role = keyof typeof ROLE_LABELS

export const isAdmin = (user: Pick<UserAccess, 'role'>) => user.role === 'ADMIN'

export const canReview = (user: Pick<UserAccess, 'role'>) =>
  isAdmin(user) || user.role === 'EDITOR'

export const canManageForm = (user: UserAccess, formId: string) =>
  isAdmin(user) || (user.role === 'EDITOR' && user.formIds.includes(formId))
