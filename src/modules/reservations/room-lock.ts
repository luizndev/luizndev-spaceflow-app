import type { Answer, BusyRoom, RoomRequest } from '@/types/reservation.types'
import type { FormLock } from '@/constants/form-options.constants'
import { overlaps } from '@/modules/shifts/shifts'
import { getShift } from './reservation-answers'

export const ROOM_TAKEN =
  'Esse espaço não está mais disponível nessa data: outra pessoa reservou primeiro. Escolha outro.'
export const ROOM_TAKEN_ON_REVIEW =
  'Outra pessoa já reservou esse espaço na data'

interface RoomSlot {
  formId: string
  lock: FormLock
  date: string
  room: string
  answers: Answer[]
}

export function getRoomSlot({ formId, lock, date, room, answers }: RoomSlot) {
  if (lock === 'nenhum') return null
  const shift = lock === 'turno' ? getShift({ answers }) : null
  return [formId, date, room, ...(shift ? [shift.id] : [])].join('|')
}

export function isRoomBusy(
  { room, shift, lock }: RoomRequest,
  busyRooms: BusyRoom[],
) {
  return busyRooms.some(
    (busy) =>
      busy.room === room &&
      (lock !== 'turno' ||
        !shift ||
        !busy.shift ||
        overlaps(busy.shift, shift)),
  )
}
