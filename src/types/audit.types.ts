export interface AuditLogEntry {
  id: string
  createdAt: Date
  action: string
  target: string
  details: string
  actorId: string | null
  actorName: string
  actorEmail: string
}
