import type { UserAccess } from '@/types/user.types'

export const isAdmin = (user: Pick<UserAccess, 'role'>) => user.role === 'ADMIN'

export const canReview = (user: Pick<UserAccess, 'role'>) =>
  isAdmin(user) || user.role === 'EDITOR'

export const canManageForm = (user: UserAccess, formId: string) =>
  isAdmin(user) || (user.role === 'EDITOR' && user.formIds.includes(formId))
