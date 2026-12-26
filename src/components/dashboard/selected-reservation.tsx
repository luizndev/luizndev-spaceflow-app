import type { ScheduledReservation } from '@/domain/reservations/reservation.types'
import type { Moment } from '@/domain/reservations/day-schedule'
import { ReservationDetails } from '@/components/reservations/reservation-details'
import { StatusBadge } from '@/components/reservations/status-badge'
import { getAgendaItem } from '@/domain/reservations/reservation-agenda'
import { getDetails } from '@/domain/reservations/reservation-answers'

const MOMENTS: Record<Moment, string> = {
  AGORA: 'Acontecendo agora',
  DEPOIS: 'Ainda vai acontecer',
  ENCERRADA: 'Encerrada',
}

interface SelectedReservationProps extends ScheduledReservation {
  moment: Moment
}

export function SelectedReservation({
  reservation,
  range,
  moment,
}: SelectedReservationProps) {
  const facts = [
    ['Responsável', reservation.professor?.name],
    ['Espaço', reservation.ambiente],
    ['Horário', range.label],
    ['Detalhes', getDetails(reservation).join(' · ')],
  ].filter(([, value]) => value)

  return (
    <div
      role="region"
      aria-label="Pedido selecionado"
      className="border-t bg-muted/50 p-5"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="font-semibold">{getAgendaItem(reservation).title}</h3>
        <StatusBadge status={reservation.status} />
        <span className="text-sm text-muted-foreground">{MOMENTS[moment]}</span>
        <div className="ml-auto">
          <ReservationDetails reservation={reservation} canReview />
        </div>
      </div>
      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
