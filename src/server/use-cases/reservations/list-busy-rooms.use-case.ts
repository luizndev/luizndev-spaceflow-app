import type {
  BusyRoom,
  RoomBooking,
} from '@/domain/reservations/reservation.types'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import { z } from 'zod'
import { getAnswerByRole } from '@/domain/reservations/reservation-answers'
import { parseInput } from '@/server/validation/parse-input'

const querySchema = z.object({ data: z.iso.date('Data inválida') })

export const toBusyRooms = (reservations: RoomBooking[]): BusyRoom[] =>
  reservations.map((reservation) => ({
    ambiente: reservation.ambiente,
    periodo: getAnswerByRole(reservation, 'periodo') ?? null,
  }))

interface Dependencies {
  reservations: Pick<ReservationRepository, 'listBusyRooms'>
}

export function createListBusyRooms({ reservations }: Dependencies) {
  return async (formId: string, input: unknown) => {
    const { data } = parseInput(querySchema, input)
    return {
      ocupados: toBusyRooms(await reservations.listBusyRooms(formId, data)),
    }
  }
}
