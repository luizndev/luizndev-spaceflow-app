import type { Role } from '@/constants/roles.constants'
import type { ManagedUser, Person, UserAccess } from '@/types/user.types'
import type { StoredFile } from './stored-file.port'

export interface UserProfile {
  name: string
  email: string
  givenName: string | null
  jobTitle: string | null
}

export interface UserData extends UserProfile {
  microsoftId: string
  lastLoginAt: Date
  photo?: StoredFile | null
  role?: Role
}

export interface UserAccount extends Person {
  microsoftId: string | null
  givenName: string | null
  jobTitle: string | null
  role: Role
}

export interface UserDetails extends UserAccount {
  createdAt: Date
  lastLoginAt: Date | null
  photo: { updatedAt: Date } | null
  editableForms: { formId: string }[]
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserAccount | null>
  findByMicrosoftId(microsoftId: string): Promise<UserAccount | null>
  findById(id: string): Promise<UserDetails | null>
  listAll(): Promise<ManagedUser[]>
  listEditors(formId: string): Promise<Person[]>
  setAccess(id: string, access: UserAccess): Promise<unknown>
  findPhoto(userId: string): Promise<StoredFile | null>
  create(data: UserData): Promise<UserAccount>
  update(id: string, data: UserData): Promise<UserAccount>
  countAdmins(): Promise<number>
  delete(id: string): Promise<unknown>
}
