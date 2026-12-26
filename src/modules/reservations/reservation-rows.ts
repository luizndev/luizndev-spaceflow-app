import type { Reservation } from '@/types/reservation.types'
import { formatData } from '@/utils/format'

type ReservationRow = [label: string, value: string]

export function getReservationRows({
  professor,
  ambiente,
  data,
  respostas,
  solicitadaEm,
}: Pick<
  Reservation,
  'professor' | 'ambiente' | 'data' | 'respostas' | 'solicitadaEm'
>): ReservationRow[] {
  return [
    ...(professor
      ? [
          [
            'Solicitante',
            `${professor.name} (${professor.email})`,
          ] satisfies ReservationRow,
        ]
      : []),
    ['Ambiente', ambiente],
    ['Data', formatData(data)],
    ...respostas.map(
      ({ rotulo, valor }) => [rotulo, valor] satisfies ReservationRow,
    ),
    ['Pedido em', formatData(solicitadaEm)],
  ]
}
