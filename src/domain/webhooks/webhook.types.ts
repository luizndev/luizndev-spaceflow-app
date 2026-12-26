import type { AuditAction } from '@/domain/audit/audit-actions.constants'
import type { Person } from '@/domain/auth/user.types'
import type { DeliveryStatus } from './webhook.schema'

export interface WebhookSubscription {
  actions: string[]
  personId: string | null
  isActive: boolean
}

export interface WebhookPayload {
  evento: string
  descricao: string
  ocorridoEm: string
  autor: { id: string; nome: string; email: string }
  alvo: string
  detalhes: string
  dados: Record<string, unknown>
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
