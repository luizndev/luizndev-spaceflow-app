import type { Prisma } from '@prisma/client'
import type { FormDefinition } from '@/domain/forms/form-definition'
import type {
  Answer,
  Requester,
  Reservation,
} from '@/domain/reservations/reservation.types'
import { fromJson, toJson } from '@/server/database/json'
import type { DatabaseClient } from '@/server/database/prisma'
import type {
  FormScope,
  ReservationRepository,
} from '@/server/ports/reservation.repository.port'
import { getToday } from '@/domain/reservations/reservation-dates'
import {
  ROOM_TAKEN,
  ROOM_TAKEN_ON_REVIEW,
} from '@/domain/reservations/room-lock'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/domain/reservations/reservation-status.constants'
import { isUniqueViolation } from '@/server/database/unique-violation'
import { ConflictError } from '@/server/errors/app-error'

const toDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`)
const toIsoDate = (date: Date) => date.toISOString().slice(0, 10)

const SUMMARY = {
  token: true,
  status: true,
  data: true,
  ambiente: true,
  respostas: true,
  createdAt: true,
  form: { select: { id: true, nome: true, definicao: true } },
  roteiro: { select: { fileName: true } },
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
  data: Date
  ambiente: string
  respostas: Prisma.JsonValue
  createdAt: Date
  form: { id: string; nome: string; definicao: Prisma.JsonValue }
  roteiro: { fileName: string } | null
  user?: Requester
}

function toSummary({
  token,
  ambiente,
  respostas,
  data,
  status,
  createdAt,
  form,
  roteiro,
  user,
}: ReservationRow): Reservation {
  return {
    token,
    ambiente,
    respostas: fromJson<Answer[]>(respostas),
    data: toIsoDate(data),
    status: STATUS_LABELS[status],
    solicitadaEm: getToday(createdAt),
    form: {
      id: form.id,
      nome: form.nome,
      cor: fromJson<FormDefinition>(form.definicao).cor,
    },
    hasFile: Boolean(roteiro),
    ...(user && { professor: user }),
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

    create: ({ data, roteiro, respostas, ...reservation }) =>
      rejectTakenRoom(
        prisma.reservation.create({
          data: {
            ...reservation,
            respostas: toJson(respostas),
            data: toDate(data),
            ...(roteiro && { roteiro: { create: roteiro } }),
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
          data: { gte: toDate(from), ...(to && { lte: toDate(to) }) },
        },
        orderBy: [{ data: 'asc' }, { createdAt: 'asc' }],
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
          data: { gte: toDate(from) },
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

    async listBusyRooms(formId, data) {
      const reservations = await prisma.reservation.findMany({
        where: { formId, data: toDate(data), status: { not: 'NEGADO' } },
        select: { ambiente: true, respostas: true },
      })
      return reservations.map(({ ambiente, respostas }) => ({
        ambiente,
        respostas: fromJson<Answer[]>(respostas),
      }))
    },

    async findForReview(token) {
      const reservation = await prisma.reservation.findUnique({
        where: { token },
        select: {
          token: true,
          status: true,
          data: true,
          ambiente: true,
          respostas: true,
          formId: true,
          form: { select: { nome: true, definicao: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      })
      return (
        reservation && {
          ...reservation,
          data: toIsoDate(reservation.data),
          respostas: fromJson<Answer[]>(reservation.respostas),
          form: {
            ...reservation.form,
            definicao: fromJson<FormDefinition>(reservation.form.definicao),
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
      prisma.roteiro.findFirst({
        where: { reservation: { token } },
        include: { reservation: { select: { userId: true, formId: true } } },
      }),
  }
}
