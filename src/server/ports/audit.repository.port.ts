import type { Person } from '@/domain/auth/user.types'
import type { AuditLogEntry } from '@/domain/audit/audit.types'
import type { AuditEvent } from '@/domain/webhooks/webhook.types'

export interface AuditRecord extends AuditEvent {
  ownerId?: string
}

export interface AuditQuery {
  page: number
  action?: string
  search?: string
}

export interface AuditPage {
  logs: AuditLogEntry[]
  page: number
  pageCount: number
  total: number
  first: number
  last: number
}

export interface AuditRepository {
  record(entry: AuditRecord): Promise<void>
  list(query: AuditQuery): Promise<AuditPage>
  listByActor(actorId: string): Promise<AuditLogEntry[]>
  anonymize(person: Person, replacement: string): Promise<void>
  deleteBefore(date: Date): Promise<unknown>
}
