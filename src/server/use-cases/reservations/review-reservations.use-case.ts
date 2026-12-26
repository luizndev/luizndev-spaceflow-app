import type { SessionUser, UserAccess } from '@/types/user.types'
import type {
  ReservationForReview,
  ReservationRepository,
} from '@/server/ports/reservation.repository.port'
import type { EmailTrigger } from '@/constants/email-triggers.constants'
import type { NotifyByEmail } from '@/server/ports/email-notifier.port'
import type { Calendar } from '@/server/ports/calendar.port'
import type {
  Repositories,
  Transaction,
} from '@/server/ports/repositories.port'
import { reservationStatusSchema } from '@/schemas/reservation.schema'
import { canManageForm, isAdmin } from '@/modules/auth/permissions'
import { getShift } from '@/modules/reservations/reservation-answers'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/constants/reservation-status.constants'
import {
  getRoomSlot,
  isRoomBusy,
  ROOM_TAKEN_ON_REVIEW,
} from '@/modules/reservations/room-lock'
import { toReservationEvent } from '@/modules/webhooks/reservation-event'
import { toReservationEmail } from '@/server/email/reservation-values'
import { AppError, ConflictError } from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'
import { toBusyRooms } from './list-busy-rooms.use-case'

const NOT_FOUND = 'Pedido não encontrado'
const STATUS_TRIGGERS: Record<ReservationStatus, EmailTrigger> = {
  AGUARDANDO_CONFIRMACAO: 'reservation.reopened',
  CONFIRMADO: 'reservation.confirmed',
  NEGADO: 'reservation.denied',
}

interface Dependencies {
  reservations: Pick<ReservationRepository, 'listByForms'>
  transaction: Transaction
  calendar: Pick<Calendar, 'isConfigured'>
  syncLater: (token: string) => void
  notifyByEmail: NotifyByEmail
  today: () => string
}

export function createReviewUseCases({
  reservations,
  transaction,
  calendar,
  syncLater,
  notifyByEmail,
  today,
}: Dependencies) {
  async function queueInvite(
    { calendarEvents }: Repositories,
    { token, date }: ReservationForReview,
    status: ReservationStatus,
  ) {
    if (status !== 'CONFIRMADO') return calendarEvents.requeue(token)
    if (!calendar.isConfigured || date < today()) return false
    if (!(await calendarEvents.getTemplate()).isActive) return false
    await calendarEvents.queue(token)
    return true
  }

  async function getSlot(
    { reservations: repository }: Repositories,
    reservation: ReservationForReview,
    status: ReservationStatus,
  ) {
    if (status === 'NEGADO') return null
    const { lock } = reservation.form.definition
    if (reservation.status === 'NEGADO' && lock !== 'nenhum') {
      const busyRooms = toBusyRooms(
        await repository.listBusyRooms(reservation.formId, reservation.date),
      )
      if (
        isRoomBusy(
          {
            room: reservation.room,
            shift: getShift(reservation),
            lock,
          },
          busyRooms,
        )
      ) {
        throw new ConflictError(ROOM_TAKEN_ON_REVIEW)
      }
    }
    return getRoomSlot({ ...reservation, lock })
  }

  return {
    listManagedReservations: (user: UserAccess) =>
      reservations.listByForms(isAdmin(user) ? null : user.formIds),

    async changeReservationStatus(
      token: string,
      input: unknown,
      user: SessionUser,
    ) {
      const { status } = parseInput(reservationStatusSchema, input)

      const changed = await transaction(async (repositories) => {
        const reservation = await repositories.reservations.findForReview(token)
        if (!reservation || !canManageForm(user, reservation.formId))
          throw new AppError(404, NOT_FOUND)

        if (reservation.status === status) return null

        const labSlot = await getSlot(repositories, reservation, status)
        const hasChanged = await repositories.reservations.changeStatus(token, {
          from: reservation.status,
          to: status,
          labSlot,
        })
        if (!hasChanged)
          throw new ConflictError(
            'Outra pessoa acabou de mudar esse pedido. Atualize a página.',
          )
        await repositories.audit.record({
          actor: user,
          action: 'PEDIDO_STATUS',
          target: token,
          details: `De ${STATUS_LABELS[reservation.status]} para ${STATUS_LABELS[status]}`,
          ownerId: reservation.user.id,
          data: toReservationEvent({
            ...reservation,
            status,
            previousStatus: reservation.status,
          }),
        })
        const hasInvite = await queueInvite(repositories, reservation, status)
        return { reservation, hasInvite }
      })
      if (changed) {
        const { reservation, hasInvite } = changed
        if (hasInvite) syncLater(token)
        notifyByEmail({
          ...toReservationEmail({
            ...reservation,
            status,
            previousStatus: reservation.status,
            reviewer: user,
          }),
          trigger: STATUS_TRIGGERS[status],
          to: reservation.user,
          formId: reservation.formId,
        })
      }
      return { status: STATUS_LABELS[status] }
    },
  }
}
