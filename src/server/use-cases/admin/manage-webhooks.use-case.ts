import type { Person } from '@/domain/auth/user.types'
import type {
  Webhook,
  WebhookSubscription,
} from '@/domain/webhooks/webhook.types'
import type { Transaction } from '@/server/ports/repositories.port'
import type { WebhookRepository } from '@/server/ports/webhook.repository.port'
import type { WebhookDispatcher } from '@/server/ports/webhook-gateway.port'
import { randomBytes } from 'node:crypto'
import { TEST_EVENT } from '@/domain/webhooks/webhook-events'
import {
  type WebhookInput,
  webhookSchema,
} from '@/domain/webhooks/webhook.schema'
import { AppError } from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'

const createSecret = () => `whsec_${randomBytes(32).toString('hex')}`

const toRecord = (
  { scope, allEvents, actions, ...webhook }: WebhookInput,
  admin: Person,
  current?: Webhook,
) => ({
  ...webhook,
  actions: allEvents ? [] : [...new Set(actions)],
  personId: scope === 'EU' ? (current?.personId ?? admin.id) : null,
})

interface Dependencies {
  webhooks: WebhookRepository
  transaction: Transaction
  dispatcher: WebhookDispatcher
}

export function createWebhookUseCases({
  webhooks,
  transaction,
  dispatcher,
}: Dependencies) {
  async function findWebhook(repository: WebhookRepository, id: string) {
    const webhook = await repository.findById(id)
    if (!webhook) throw new AppError(404, 'Webhook não encontrado')
    return webhook
  }
  const describe = ({ personId, isActive }: WebhookSubscription) =>
    `Alcance: ${personId ? 'uma pessoa' : 'o sistema todo'}. ${isActive ? 'Ativo' : 'Desativado'}`

  return {
    async createWebhook(input: unknown, admin: Person) {
      const record = toRecord(parseInput(webhookSchema, input), admin)
      await transaction(async ({ webhooks: repository, audit }) => {
        await repository.create({ ...record, secret: createSecret() })
        await audit.record({
          actor: admin,
          action: 'WEBHOOK_CRIADO',
          target: record.name,
          details: describe(record),
        })
      })
    },

    async updateWebhook(id: string, input: unknown, admin: Person) {
      const webhook = parseInput(webhookSchema, input)
      await transaction(async ({ webhooks: repository, audit }) => {
        const record = toRecord(
          webhook,
          admin,
          await findWebhook(repository, id),
        )
        await repository.update(id, record)
        await audit.record({
          actor: admin,
          action: 'WEBHOOK_ALTERADO',
          target: record.name,
          details: describe(record),
        })
      })
    },

    async deleteWebhook(id: string, admin: Person) {
      await transaction(async ({ webhooks: repository, audit }) => {
        const { name } = await findWebhook(repository, id)
        await repository.delete(id)
        await audit.record({
          actor: admin,
          action: 'WEBHOOK_EXCLUIDO',
          target: name,
        })
      })
    },

    async testWebhook(id: string, admin: Person) {
      const { name } = await findWebhook(webhooks, id)
      const payload = {
        evento: TEST_EVENT,
        descricao: 'Teste enviado pelo SpaceFlow',
        ocorridoEm: new Date().toISOString(),
        autor: { id: admin.id, nome: admin.name, email: admin.email },
        alvo: name,
        detalhes: '',
        dados: {},
      }
      const delivery = await webhooks.createDelivery({
        webhookId: id,
        event: TEST_EVENT,
        payload,
      })
      return dispatcher.deliverNow(delivery.id)
    },

    async listWebhookDeliveries(id: string) {
      await findWebhook(webhooks, id)
      return webhooks.listDeliveries(id)
    },

    async resendWebhookDelivery(webhookId: string, deliveryId: string) {
      const delivery = await webhooks.findDelivery(deliveryId)
      if (delivery?.webhookId !== webhookId)
        throw new AppError(404, 'Envio não encontrado')
      return dispatcher.deliverNow(deliveryId)
    },
  }
}
