import type { DeliveryStatus } from '@/domain/webhooks/webhook.schema'
import type { WebhookPayload } from '@/domain/webhooks/webhook.types'

export interface WebhookTarget {
  url: string
  secret: string
}

export interface WebhookMessage {
  id: string
  event: string
  payload: WebhookPayload
}

export interface SendResult {
  statusCode: number | null
  error: string
}

export interface DeliveryResult extends SendResult {
  status: DeliveryStatus
}

export interface WebhookClient {
  send(target: WebhookTarget, message: WebhookMessage): Promise<SendResult>
}

export interface WebhookDispatcher {
  deliverAll(ids: string[]): Promise<void>
  deliverNow(id: string): Promise<DeliveryResult>
}
