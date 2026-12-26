import type { WebhookPayload } from '@/domain/webhooks/webhook.types'
import { fromJson, toJson } from '@/server/database/json'
import type { DatabaseClient } from '@/server/database/prisma'
import type { WebhookRepository } from '@/server/ports/webhook.repository.port'

const HISTORY_SIZE = 20
const DELIVERY = {
  id: true,
  event: true,
  payload: true,
  status: true,
  attempts: true,
  statusCode: true,
  error: true,
  createdAt: true,
  sentAt: true,
} as const

export function createWebhookRepository(
  prisma: DatabaseClient,
): WebhookRepository {
  return {
    listAll: () =>
      prisma.webhook.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          person: { select: { name: true } },
          deliveries: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { status: true, statusCode: true, createdAt: true },
          },
        },
      }),
    listActive: () => prisma.webhook.findMany({ where: { isActive: true } }),
    findById: (id) => prisma.webhook.findUnique({ where: { id } }),
    create: (data) => prisma.webhook.create({ data }),
    update: (id, data) => prisma.webhook.update({ where: { id }, data }),
    delete: (id) => prisma.webhook.delete({ where: { id } }),

    createDelivery: ({ payload, ...data }) =>
      prisma.webhookDelivery.create({
        data: { ...data, payload: toJson(payload) },
      }),
    async findDelivery(id) {
      const delivery = await prisma.webhookDelivery.findUnique({
        where: { id },
        include: { webhook: true },
      })
      return (
        delivery && {
          ...delivery,
          payload: fromJson<WebhookPayload>(delivery.payload),
        }
      )
    },
    updateDelivery: (id, data) =>
      prisma.webhookDelivery.updateMany({ where: { id }, data }),
    async listDeliveries(webhookId) {
      const deliveries = await prisma.webhookDelivery.findMany({
        where: { webhookId },
        orderBy: { createdAt: 'desc' },
        take: HISTORY_SIZE,
        select: DELIVERY,
      })
      return deliveries.map((delivery) => ({
        ...delivery,
        payload: fromJson<WebhookPayload>(delivery.payload),
      }))
    },
    deleteDeliveriesAbout: ({ id, email }) =>
      prisma.webhookDelivery.deleteMany({
        where: {
          OR: [
            { payload: { path: ['autor', 'id'], equals: id } },
            {
              payload: {
                path: ['dados', 'solicitante', 'email'],
                equals: email,
              },
            },
            { payload: { path: ['dados', 'usuario', 'id'], equals: id } },
          ],
        },
      }),
    deleteDeliveriesBefore: (date) =>
      prisma.webhookDelivery.deleteMany({ where: { createdAt: { lt: date } } }),
  }
}
