import type { SessionUser, UserAccess } from '@/domain/auth/user.types'
import type {
  ReservationForReview,
  ReservationRepository,
} from '@/server/ports/reservation.repository.port'
import type {
  Repositories,
  Transaction,
} from '@/server/ports/repositories.port'
import { z } from 'zod'
import { canManageForm, isAdmin } from '@/domain/auth/permissions'
import { getAnswerByRole } from '@/domain/reservations/reservation-answers'
import {
  type ReservationStatus,
  STATUS_LABELS,
  STATUSES,
} from '@/domain/reservations/reservation-status.constants'
import {
  getRoomSlot,
  isRoomBusy,
  ROOM_TAKEN_ON_REVIEW,
} from '@/domain/reservations/room-lock'
import { toReservationEvent } from '@/domain/webhooks/reservation-event'
import { AppError, ConflictError } from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'
import { toBusyRooms } from './list-busy-rooms.use-case'

const statusSchema = z.object({ status: z.enum(STATUSES, 'Status inválido') })
const NOT_FOUND = 'Pedido não encontrado'

interface Dependencies {
  reservations: Pick<ReservationRepository, 'listByForms'>
  transaction: Transaction
}

export function createReviewUseCases({
  reservations,
  transaction,
}: Dependencies) {
  async function getSlot(
    { reservations: repository }: Repositories,
    reservation: ReservationForReview,
    status: ReservationStatus,
  ) {
    if (status === 'NEGADO') return null
    const { bloqueio } = reservation.form.definicao
    if (reservation.status === 'NEGADO' && bloqueio !== 'nenhum') {
      const busyRooms = toBusyRooms(
        await repository.listBusyRooms(reservation.formId, reservation.data),
      )
      const periodo = getAnswerByRole(reservation, 'periodo')
      if (
        isRoomBusy(
          { ambiente: reservation.ambiente, periodo, bloqueio },
          busyRooms,
        )
      ) {
        throw new ConflictError(ROOM_TAKEN_ON_REVIEW)
      }
    }
    return getRoomSlot({ ...reservation, bloqueio })
  }

  return {
    listManagedReservations: (user: UserAccess) =>
      reservations.listByForms(isAdmin(user) ? null : user.formIds),

    async changeReservationStatus(
      token: string,
      input: unknown,
      user: SessionUser,
    ) {
      const { status } = parseInput(statusSchema, input)

      return transaction(async (repositories) => {
        const reservation = await repositories.reservations.findForReview(token)
        if (!reservation || !canManageForm(user, reservation.formId))
          throw new AppError(404, NOT_FOUND)

        if (reservation.status !== status) {
          const labSlot = await getSlot(repositories, reservation, status)
          const hasChanged = await repositories.reservations.changeStatus(
            token,
            {
              from: reservation.status,
              to: status,
              labSlot,
            },
          )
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
        }
        return { status: STATUS_LABELS[status] }
      })
    },
  }
}
