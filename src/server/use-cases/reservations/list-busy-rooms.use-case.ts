import type { BusyRoom, RoomBooking } from '@/types/reservation.types'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import { busyRoomsQuerySchema } from '@/schemas/reservation.schema'
import { getAnswerByRole } from '@/modules/reservations/reservation-answers'
import { parseInput } from '@/server/validation/parse-input'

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
    const { data } = parseInput(busyRoomsQuerySchema, input)
    return {
      ocupados: toBusyRooms(await reservations.listBusyRooms(formId, data)),
    }
  }
}
