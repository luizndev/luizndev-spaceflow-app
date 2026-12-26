import type { Reservation } from '@/types/reservation.types'
import { formatData } from '@/utils/format'

type ReservationRow = [label: string, value: string]

export function getReservationRows({
  requester,
  room,
  date,
  answers,
  requestedAt,
}: Pick<
  Reservation,
  'requester' | 'room' | 'date' | 'answers' | 'requestedAt'
>): ReservationRow[] {
  return [
    ...(requester
      ? [
          [
            'Solicitante',
            `${requester.name} (${requester.email})`,
          ] satisfies ReservationRow,
        ]
      : []),
    ['Ambiente', room],
    ['Data', formatData(date)],
    ...answers.map(
      ({ label, value }) => [label, value] satisfies ReservationRow,
    ),
    ['Pedido em', formatData(requestedAt)],
  ]
}
