import type { Person } from '@/domain/auth/user.types'
import type {
  Webhook,
  WebhookDelivery,
  WebhookListItem,
  WebhookPayload,
} from '@/domain/webhooks/webhook.types'

export type WebhookData = Omit<Webhook, 'id' | 'createdAt'>

export interface QueuedDelivery extends WebhookDelivery {
  webhookId: string
  webhook: Webhook
}

export interface NewDelivery {
  webhookId: string
  event: string
  payload: WebhookPayload
}

export type DeliveryUpdate = Partial<
  Omit<WebhookDelivery, 'id' | 'payload' | 'event' | 'createdAt'>
>

export interface WebhookRepository {
  listAll(): Promise<WebhookListItem[]>
  listActive(): Promise<Webhook[]>
  findById(id: string): Promise<Webhook | null>
  create(data: WebhookData): Promise<unknown>
  update(id: string, data: Partial<WebhookData>): Promise<unknown>
  delete(id: string): Promise<unknown>
  createDelivery(data: NewDelivery): Promise<{ id: string }>
  findDelivery(id: string): Promise<QueuedDelivery | null>
  updateDelivery(id: string, data: DeliveryUpdate): Promise<unknown>
  listDeliveries(webhookId: string): Promise<WebhookDelivery[]>
  deleteDeliveriesAbout(person: Person): Promise<unknown>
  deleteDeliveriesBefore(date: Date): Promise<unknown>
}
