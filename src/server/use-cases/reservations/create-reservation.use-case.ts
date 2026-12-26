import type { Person } from '@/types/user.types'
import { getErrorMessage } from '@/utils/errors'
import type { FormRepository } from '@/server/ports/form.repository.port'
import type { EmailMessage, Mailer } from '@/server/ports/mailer.port'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import type {
  Repositories,
  Transaction,
} from '@/server/ports/repositories.port'
import { createAnswersSchema } from '@/schemas/form-answers.schema'
import { buildAnswers } from '@/modules/forms/form-answers'
import { findFileField } from '@/modules/forms/form-fields'
import { toReservationEvent } from '@/modules/webhooks/reservation-event'
import { getAnswerByRole } from '@/modules/reservations/reservation-answers'
import {
  getRoomSlot,
  isRoomBusy,
  ROOM_TAKEN,
} from '@/modules/reservations/room-lock'
import { reservationEmail } from '@/server/email/templates/reservation.template'
import { AppError, ConflictError } from '@/server/errors/app-error'
import { readAttachment } from '@/server/files/attachment'
import { parseInput } from '@/server/validation/parse-input'
import { toBusyRooms } from './list-busy-rooms.use-case'

interface Dependencies {
  forms: Pick<FormRepository, 'findById'>
  reservations: Pick<ReservationRepository, 'findTokenByKey'>
  transaction: Transaction
  mailer: Mailer
  copyEmails: string[]
  today: () => string
}

export function createCreateReservation({
  forms,
  reservations: savedReservations,
  transaction,
  mailer,
  copyEmails,
  today,
}: Dependencies) {
  async function notify(message: EmailMessage) {
    try {
      await mailer.send(message)
    } catch (error) {
      console.error(
        `Erro ao enviar o e-mail "${message.subject}":`,
        getErrorMessage(error),
      )
    }
  }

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

    const form = await forms.findById(formId)
    if (!form?.ativo)
      throw new AppError(404, 'Esse formulário não está disponível')

    const { definicao } = form
    const values = parseInput(createAnswersSchema(definicao, today()), input)
    const fileField = findFileField(definicao)
    const file = fileField && values[fileField.id]
    const reservation = {
      data: values.data,
      ambiente: values.ambiente,
      respostas: buildAnswers(definicao, values),
      formId,
    }
    const roteiro =
      fileField && file instanceof File
        ? await readAttachment(file, fileField.id)
        : undefined
    const { bloqueio, prefixo } = definicao

    const save = async ({ reservations, audit }: Repositories) => {
      if (bloqueio !== 'nenhum') {
        const busyRooms = toBusyRooms(
          await reservations.listBusyRooms(formId, reservation.data),
        )
        const periodo = getAnswerByRole(reservation, 'periodo')
        if (
          isRoomBusy(
            { ambiente: reservation.ambiente, periodo, bloqueio },
            busyRooms,
          )
        ) {
          throw new ConflictError(ROOM_TAKEN)
        }
      }
      const token = `${prefixo}-${await reservations.takeNumber(prefixo)}`
      await reservations.create({
        ...reservation,
        token,
        roteiro,
        labSlot: getRoomSlot({ ...reservation, bloqueio }),
        userId: user.id,
        idempotencyKey,
      })
      await audit.record({
        actor: user,
        action: 'PEDIDO_CRIADO',
        target: token,
        details: `${form.nome}: ${reservation.ambiente}, ${reservation.data}`,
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

    await notify(
      reservationEmail({
        reservation: { ...reservation, token },
        form,
        user,
        copyEmails,
      }),
    )
    return { token }
  }
}
