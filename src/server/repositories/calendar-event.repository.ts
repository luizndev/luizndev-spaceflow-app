import type { DatabaseClient } from '@/server/database/prisma'
import type { CalendarEventRepository } from '@/server/ports/calendar-event.repository.port'
import { DEFAULT_INVITE } from '@/constants/invite.constants'

const SETTINGS_ID = 1
const PROBLEMS_SHOWN = 20

export function createCalendarEventRepository(
  prisma: DatabaseClient,
): CalendarEventRepository {
  const update = async (where: object, data: object) => {
    const { count } = await prisma.calendarEvent.updateMany({ where, data })
    return count > 0
  }

  return {
    async getTemplate() {
      const settings = await prisma.portalSettings.findUnique({
        where: { id: SETTINGS_ID },
      })
      return {
        isActive: settings?.isInviteActive ?? true,
        title: settings?.inviteTitle ?? DEFAULT_INVITE.title,
        description: settings?.inviteDescription ?? DEFAULT_INVITE.description,
      }
    },
    saveTemplate({ isActive, title, description }) {
      const data = {
        isInviteActive: isActive,
        inviteTitle: title,
        inviteDescription: description,
      }
      return prisma.portalSettings.upsert({
        where: { id: SETTINGS_ID },
        create: data,
        update: data,
      })
    },

    async queue(token) {
      const { id: reservationId } = await prisma.reservation.findUniqueOrThrow({
        where: { token },
        select: { id: true },
      })
      const pending = { status: 'PENDENTE', error: '' } as const
      return prisma.calendarEvent.upsert({
        where: { reservationId },
        create: { reservationId, ...pending },
        update: pending,
      })
    },
    requeue: (token) =>
      update({ reservation: { token } }, { status: 'PENDENTE', error: '' }),
    findByToken: (token) =>
      prisma.calendarEvent.findFirst({
        where: { reservation: { token } },
        select: { id: true, externalId: true },
      }),
    markCreated: (id, externalId) =>
      update({ id }, { status: 'CRIADO', externalId, error: '' }),
    markFailed: (id, error) => update({ id }, { status: 'FALHOU', error }),
    remove: (id) => prisma.calendarEvent.deleteMany({ where: { id } }),

    async listProblems() {
      const events = await prisma.calendarEvent.findMany({
        where: { status: { not: 'CRIADO' } },
        orderBy: { updatedAt: 'desc' },
        take: PROBLEMS_SHOWN,
        select: {
          status: true,
          error: true,
          updatedAt: true,
          reservation: { select: { token: true, ambiente: true, data: true } },
        },
      })
      return events.map(({ status, error, updatedAt, reservation }) => ({
        ...reservation,
        data: reservation.data.toISOString().slice(0, 10),
        status: status === 'FALHOU' ? 'FALHOU' : 'PENDENTE',
        error,
        updatedAt,
      }))
    },
    async listUpcomingByUser(userId, from) {
      const events = await prisma.calendarEvent.findMany({
        where: {
          externalId: { not: null },
          reservation: { userId, data: { gte: new Date(from) } },
        },
        select: { externalId: true },
      })
      return events.flatMap(({ externalId }) => externalId ?? [])
    },
  }
}
