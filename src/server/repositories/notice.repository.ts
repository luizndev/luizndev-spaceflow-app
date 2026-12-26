import type { Notice as NoticeRow, Prisma } from '@prisma/client'
import type { Notice } from '@/domain/notices/notice.types'
import type { DatabaseClient } from '@/server/database/prisma'
import type { NoticeRepository } from '@/server/ports/notice.repository.port'
import { getToday } from '@/domain/reservations/reservation-dates'

const ORDER: Prisma.NoticeOrderByWithRelationInput[] = [
  { isUrgent: 'desc' },
  { publishedAt: 'desc' },
]

const toNotice = ({
  publishedAt,
  expiresAt,
  ...notice
}: NoticeRow): Notice => ({
  ...notice,
  publicadoEm: getToday(publishedAt),
  venceEm: expiresAt ? getToday(expiresAt) : '',
  isScheduled: publishedAt > new Date(),
  isExpired: Boolean(expiresAt && expiresAt <= new Date()),
})

export function createNoticeRepository(
  prisma: DatabaseClient,
): NoticeRepository {
  return {
    async listActive(limit) {
      const now = new Date()
      const notices = await prisma.notice.findMany({
        where: {
          isActive: true,
          publishedAt: { lte: now },
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: ORDER,
        take: limit,
      })
      return notices.map(toNotice)
    },
    listAll: async () =>
      (await prisma.notice.findMany({ orderBy: ORDER })).map(toNotice),
    findById: (id) => prisma.notice.findUnique({ where: { id } }),
    create: (data) => prisma.notice.create({ data }),
    update: (id, data) => prisma.notice.update({ where: { id }, data }),
    delete: (id) => prisma.notice.delete({ where: { id } }),

    isBoardActive: async () =>
      (await prisma.portalSettings.findUnique({ where: { id: 1 } }))
        ?.isBoardActive ?? true,
    setBoardActive: (isBoardActive) =>
      prisma.portalSettings.upsert({
        where: { id: 1 },
        create: { isBoardActive },
        update: { isBoardActive },
      }),
  }
}
