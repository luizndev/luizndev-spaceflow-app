import type { Person } from '@/types/user.types'
import type { NotifyByEmail } from '@/server/ports/email-notifier.port'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import type {
  Repositories,
  Transaction,
} from '@/server/ports/repositories.port'
import { createAnswersSchema } from '@/schemas/form-answers.schema'
import { buildAnswers } from '@/modules/forms/form-answers'
import { findFileField } from '@/modules/forms/form-fields'
import { toReservationEvent } from '@/modules/webhooks/reservation-event'
import { getShift } from '@/modules/reservations/reservation-answers'
import {
  getRoomSlot,
  isRoomBusy,
  ROOM_TAKEN,
} from '@/modules/reservations/room-lock'
import { toReservationEmail } from '@/server/email/reservation-values'
import { AppError, ConflictError } from '@/server/errors/app-error'
import { readAttachment } from '@/server/files/attachment'
import { parseInput } from '@/server/validation/parse-input'
import type { FindOpenForm } from './find-open-form.use-case'
import { toBusyRooms } from './list-busy-rooms.use-case'

interface Dependencies {
  findOpenForm: FindOpenForm
  reservations: Pick<ReservationRepository, 'findTokenByKey'>
  transaction: Transaction
  notifyByEmail: NotifyByEmail
  copyEmails: string[]
  today: () => string
}

export function createCreateReservation({
  findOpenForm,
  reservations: savedReservations,
  transaction,
  notifyByEmail,
  copyEmails,
  today,
}: Dependencies) {
  return async function createReservation(
    formId: string,
    input: Record<string, unknown>,
    user: Person,
    idempotencyKey: string | null = null,
  ) {
    const findSaved = async () =>
      idempotencyKey
        ? savedReservations.findTokenByKey(user.id, idempotencyKey)
        : undefined
    const savedToken = await findSaved()
    if (savedToken) return { token: savedToken }

    const form = await findOpenForm(formId)
    if (!form) throw new AppError(404, 'Esse formulário não está disponível')

    const { definition } = form
    const values = parseInput(createAnswersSchema(definition, today()), input)
    const fileField = findFileField(definition)
    const file = fileField && values[fileField.id]
    const reservation = {
      date: values.date,
      room: values.room,
      answers: buildAnswers(definition, values),
      formId,
    }
    const attachment =
      fileField && file instanceof File
        ? await readAttachment(file, fileField.id)
        : undefined
    const { lock, prefix } = definition

    const save = async ({ reservations, audit }: Repositories) => {
      if (lock !== 'nenhum') {
        const busyRooms = toBusyRooms(
          await reservations.listBusyRooms(formId, reservation.date),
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
          throw new ConflictError(ROOM_TAKEN)
        }
      }
      const token = `${prefix}-${await reservations.takeNumber(prefix)}`
      await reservations.create({
        ...reservation,
        token,
        attachment,
        labSlot: getRoomSlot({ ...reservation, lock }),
        userId: user.id,
        idempotencyKey,
      })
      await audit.record({
        actor: user,
        action: 'PEDIDO_CRIADO',
        target: token,
        details: `${form.name}: ${reservation.room}, ${reservation.date}`,
        ownerId: user.id,
        data: toReservationEvent({
          ...reservation,
          token,
          form,
          user,
          status: 'AGUARDANDO_CONFIRMACAO',
        }),
      })
      return token
    }

    let token: string
    try {
      token = await transaction(save)
    } catch (error) {
      const firstToken =
        error instanceof ConflictError ? await findSaved() : undefined
      if (firstToken) return { token: firstToken }
      throw error
    }

    const email = {
      ...toReservationEmail({
        ...reservation,
        token,
        form,
        user,
        status: 'AGUARDANDO_CONFIRMACAO',
      }),
      formId,
    }
    notifyByEmail({
      ...email,
      trigger: 'reservation.created',
      to: user,
      ...(definition.emailForum && { cc: copyEmails }),
    })
    notifyByEmail({
      ...email,
      trigger: 'reservation.review_requested',
      to: { editorsOf: formId },
    })
    return { token }
  }
}
