import type { BusyRoom, RoomBooking } from '@/types/reservation.types'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import { busyRoomsQuerySchema } from '@/schemas/reservation.schema'
import { getShift } from '@/modules/reservations/reservation-answers'
import { parseInput } from '@/server/validation/parse-input'

export const toBusyRooms = (reservations: RoomBooking[]): BusyRoom[] =>
  reservations.map((reservation) => ({
    room: reservation.room,
    shift: getShift(reservation),
  }))

interface Dependencies {
  reservations: Pick<ReservationRepository, 'listBusyRooms'>
}

export function createListBusyRooms({ reservations }: Dependencies) {
  return async (formId: string, input: unknown) => {
    const { date } = parseInput(busyRoomsQuerySchema, input)
    return {
      busyRooms: toBusyRooms(await reservations.listBusyRooms(formId, date)),
    }
  }
}
