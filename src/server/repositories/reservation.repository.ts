import type { Prisma } from '@prisma/client'
import type { FormDefinition } from '@/schemas/form-definition.schema'
import type { Answer, Requester, Reservation } from '@/types/reservation.types'
import { fromJson, toJson } from '@/server/database/json'
import type { DatabaseClient } from '@/server/database/prisma'
import type {
  FormScope,
  ReservationRepository,
} from '@/server/ports/reservation.repository.port'
import { getToday } from '@/modules/reservations/reservation-dates'
import { getRoomPhoto } from '@/modules/reservations/room-photo'
import {
  ROOM_TAKEN,
  ROOM_TAKEN_ON_REVIEW,
} from '@/modules/reservations/room-lock'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/constants/reservation-status.constants'
import { isUniqueViolation } from '@/server/database/unique-violation'
import { ConflictError } from '@/server/errors/app-error'

const toDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`)
const toIsoDate = (date: Date) => date.toISOString().slice(0, 10)

const SUMMARY = {
  token: true,
  status: true,
  date: true,
  room: true,
  answers: true,
  createdAt: true,
  form: { select: { id: true, name: true, definition: true } },
  attachment: { select: { fileName: true } },
} as const

const SUMMARY_WITH_USER = {
  ...SUMMARY,
  user: { select: { name: true, email: true } },
} as const

const inForms = (formIds: FormScope) =>
  formIds ? { formId: { in: formIds } } : {}

interface ReservationRow {
  token: string
  status: ReservationStatus
  date: Date
  room: string
  answers: Prisma.JsonValue
  createdAt: Date
  form: { id: string; name: string; definition: Prisma.JsonValue }
  attachment: { fileName: string } | null
  user?: Requester
}

function toSummary({
  token,
  room,
  answers,
  date,
  status,
  createdAt,
  form,
  attachment,
  user,
}: ReservationRow): Reservation {
  const definition = fromJson<FormDefinition>(form.definition)
  return {
    token,
    room,
    answers: fromJson<Answer[]>(answers),
    date: toIsoDate(date),
    status: STATUS_LABELS[status],
    requestedAt: getToday(createdAt),
    form: {
      id: form.id,
      name: form.name,
      color: definition.color,
    },
    photo: getRoomPhoto(definition, room),
    hasFile: Boolean(attachment),
    ...(user && { requester: user }),
  }
}

async function rejectTakenRoom<T>(operation: Promise<T>, message: string) {
  try {
    return await operation
  } catch (error) {
    if (isUniqueViolation(error)) throw new ConflictError(message)
    throw error
  }
}

export function createReservationRepository(
  prisma: DatabaseClient,
): ReservationRepository {
  return {
    async takeNumber(prefix) {
      const { lastNumber } = await prisma.reservationCounter.upsert({
        where: { prefix },
        create: { prefix, lastNumber: 1 },
        update: { lastNumber: { increment: 1 } },
      })
      return lastNumber
    },

    create: ({ date, attachment, answers, ...reservation }) =>
      rejectTakenRoom(
        prisma.reservation.create({
          data: {
            ...reservation,
            answers: toJson(answers),
            date: toDate(date),
            ...(attachment && { attachment: { create: attachment } }),
          },
        }),
        ROOM_TAKEN,
      ),

    async listByUser(userId) {
      const reservations = await prisma.reservation.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: SUMMARY,
      })
      return reservations.map(toSummary)
    },

    async listByForms(formIds) {
      const reservations = await prisma.reservation.findMany({
        where: inForms(formIds),
        orderBy: { createdAt: 'desc' },
        select: SUMMARY_WITH_USER,
      })
      return reservations.map(toSummary)
    },

    async listSchedule(formIds, { from, to, take }) {
      const reservations = await prisma.reservation.findMany({
        where: {
          ...inForms(formIds),
          status: { not: 'NEGADO' },
          date: { gte: toDate(from), ...(to && { lte: toDate(to) }) },
        },
        orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
        take,
        select: SUMMARY_WITH_USER,
      })
      return reservations.map(toSummary)
    },

    countAwaiting: (formIds, from) =>
      prisma.reservation.count({
        where: {
          ...inForms(formIds),
          status: 'AGUARDANDO_CONFIRMACAO',
          date: { gte: toDate(from) },
        },
      }),

    async listByTokens(tokens) {
      const reservations = await prisma.reservation.findMany({
        where: { token: { in: tokens } },
        select: { ...SUMMARY_WITH_USER, userId: true },
      })
      return reservations.map((reservation) => ({
        ...toSummary(reservation),
        userId: reservation.userId,
      }))
    },

    findTokenByKey: async (userId, idempotencyKey) =>
      (
        await prisma.reservation.findUnique({
          where: { userId_idempotencyKey: { userId, idempotencyKey } },
          select: { token: true },
        })
      )?.token,

    async listBusyRooms(formId, date) {
      const reservations = await prisma.reservation.findMany({
        where: { formId, date: toDate(date), status: { not: 'NEGADO' } },
        select: { room: true, answers: true },
      })
      return reservations.map(({ room, answers }) => ({
        room,
        answers: fromJson<Answer[]>(answers),
      }))
    },

    async findForReview(token) {
      const reservation = await prisma.reservation.findUnique({
        where: { token },
        select: {
          token: true,
          status: true,
          date: true,
          room: true,
          answers: true,
          formId: true,
          form: { select: { name: true, definition: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      })
      return (
        reservation && {
          ...reservation,
          date: toIsoDate(reservation.date),
          answers: fromJson<Answer[]>(reservation.answers),
          form: {
            ...reservation.form,
            definition: fromJson<FormDefinition>(reservation.form.definition),
          },
        }
      )
    },

    async changeStatus(token, { from, to, labSlot }) {
      const { count } = await rejectTakenRoom(
        prisma.reservation.updateMany({
          where: { token, status: from },
          data: { status: to, labSlot },
        }),
        ROOM_TAKEN_ON_REVIEW,
      )
      return count === 1
    },

    findScript: (token) =>
      prisma.attachment.findFirst({
        where: { reservation: { token } },
        include: { reservation: { select: { userId: true, formId: true } } },
      }),
  }
}
