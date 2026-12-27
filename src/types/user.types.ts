import type { Role } from '@/constants/roles.constants'

export interface Person {
  id: string
  name: string
  email: string
}

export interface UserAccess {
  role: Role
  formIds: string[]
}

export interface SessionUser extends Person, UserAccess {
  givenName: string | null
  jobTitle: string | null
  photoUrl: string | null
}

export interface ManagedUser extends Person, UserAccess {
  jobTitle: string | null
  lastLoginAt: Date | null
}
