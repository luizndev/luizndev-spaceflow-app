import { AppError } from '@/server/errors/app-error'
import type {
  DeliveryResult,
  WebhookClient,
  WebhookDispatcher,
} from '@/server/ports/webhook-gateway.port'
import type {
  QueuedDelivery,
  WebhookRepository,
} from '@/server/ports/webhook.repository.port'

const RETRY_DELAYS_IN_MS = [0, 2_000, 10_000]
const DAYS_KEPT = 30
const DAY_IN_MS = 86_400_000

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

interface Dependencies {
  webhooks: Pick<
    WebhookRepository,
    'findDelivery' | 'updateDelivery' | 'deleteDeliveriesBefore'
  >
  client: WebhookClient
  delays?: number[]
}

export function createWebhookDispatcher({
  webhooks,
  client,
  delays = RETRY_DELAYS_IN_MS,
}: Dependencies): WebhookDispatcher {
  async function attempt(
    delivery: QueuedDelivery,
    attempts: number,
    isLast: boolean,
  ): Promise<DeliveryResult> {
    const { statusCode, error } = await client.send(delivery.webhook, delivery)
    const status = error ? (isLast ? 'FALHOU' : 'PENDENTE') : 'ENTREGUE'
    await webhooks.updateDelivery(delivery.id, {
      status,
      attempts,
      statusCode,
      error,
      sentAt: new Date(),
    })
    return { status, statusCode, error }
  }

  async function deliver(id: string) {
    for (const [index, delay] of delays.entries()) {
      if (delay) await wait(delay)
      const delivery = await webhooks.findDelivery(id)
      if (!delivery) return
      if (!delivery.webhook.isActive) {
        await webhooks.updateDelivery(id, {
          status: 'FALHOU',
          error: 'Webhook desligado antes do envio',
        })
        return
      }
      const { status } = await attempt(
        delivery,
        delivery.attempts + 1,
        index === delays.length - 1,
      )
      if (status === 'ENTREGUE') return
    }
  }

  return {
    async deliverAll(ids) {
      const results = await Promise.allSettled(ids.map(deliver))
      for (const result of results) {
        if (result.status === 'rejected')
          console.error('Erro ao enviar webhook:', result.reason)
      }
      await webhooks
        .deleteDeliveriesBefore(new Date(Date.now() - DAYS_KEPT * DAY_IN_MS))
        .catch(() => {})
    },
    async deliverNow(id) {
      const delivery = await webhooks.findDelivery(id)
      if (!delivery) throw new AppError(404, 'Envio não encontrado')
      return attempt(delivery, delivery.attempts + 1, true)
    },
  }
}
