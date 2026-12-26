import type { Answer, BusyRoom, RoomRequest } from '@/types/reservation.types'
import type { FormLock } from '@/constants/form-options.constants'
import { getAnswerByRole } from './reservation-answers'

export const ROOM_TAKEN =
  'Esse espaço não está mais disponível nessa data: outra pessoa reservou primeiro. Escolha outro.'
export const ROOM_TAKEN_ON_REVIEW =
  'Outra pessoa já reservou esse espaço na data'

interface RoomSlot {
  formId: string
  bloqueio: FormLock
  data: string
  ambiente: string
  respostas: Answer[]
}

export function getRoomSlot({
  formId,
  bloqueio,
  data,
  ambiente,
  respostas,
}: RoomSlot) {
  if (bloqueio === 'nenhum') return null
  const slot: (string | undefined)[] = [formId, data, ambiente]
  if (bloqueio === 'turno') slot.push(getAnswerByRole({ respostas }, 'periodo'))
  return slot.join('|')
}

export function isRoomBusy(
  { ambiente, periodo, bloqueio }: RoomRequest,
  busyRooms: BusyRoom[],
) {
  return busyRooms.some(
    (busy) =>
      busy.ambiente === ambiente &&
      (bloqueio !== 'turno' || busy.periodo === periodo),
  )
}
