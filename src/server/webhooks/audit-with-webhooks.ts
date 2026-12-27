import type { AuditRepository } from '@/server/ports/audit.repository.port'
import type { WebhookRepository } from '@/server/ports/webhook.repository.port'
import {
  buildPayload,
  isInterested,
  WEBHOOK_EVENTS,
} from '@/modules/webhooks/webhook-events'

interface Dependencies {
  audit: AuditRepository
  webhooks: Pick<WebhookRepository, 'listActive' | 'createDelivery'>
  onQueued: (deliveryId: string) => void
}

export function createAuditWithWebhooks({
  audit,
  webhooks,
  onQueued,
}: Dependencies): AuditRepository {
  return {
    ...audit,
    async record({ data, ownerId, ...entry }) {
      await audit.record(entry)
      const { action, actor } = entry
      const interested = (await webhooks.listActive()).filter((webhook) =>
        isInterested(webhook, { action, actorId: actor.id, ownerId }),
      )
      const payload = buildPayload({ ...entry, data })
      for (const { id } of interested) {
        const delivery = await webhooks.createDelivery({
          webhookId: id,
          event: WEBHOOK_EVENTS[action],
          payload,
        })
        onQueued(delivery.id)
      }
    },
  }
}
