import type { AuditAction } from '@/constants/audit-actions.constants'
import type { Person } from './user.types'
import type { DeliveryStatus } from '@/schemas/webhook.schema'

export interface WebhookSubscription {
  actions: string[]
  personId: string | null
  isActive: boolean
}

export interface WebhookPayload {
  event: string
  description: string
  occurredAt: string
  actor: { id: string; name: string; email: string }
  target: string
  details: string
  data: Record<string, unknown>
}

export interface AuditEvent {
  actor: Person
  action: AuditAction
  target: string
  details?: string
  data?: Record<string, unknown>
}

export interface Webhook extends WebhookSubscription {
  id: string
  name: string
  url: string
  secret: string
  createdAt: Date
}

export interface WebhookListItem extends Webhook {
  person: { name: string } | null
  deliveries: {
    status: DeliveryStatus
    statusCode: number | null
    createdAt: Date
  }[]
}

export interface WebhookDelivery {
  id: string
  event: string
  payload: WebhookPayload
  status: DeliveryStatus
  attempts: number
  statusCode: number | null
  error: string
  createdAt: Date
  sentAt: Date | null
}
