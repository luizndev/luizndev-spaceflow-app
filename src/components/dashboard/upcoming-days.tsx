import type { DayGroup } from '@/domain/reservations/reservation.types'
import { ArrowRight } from 'lucide-react'
import { EmptyState } from '@/components/reservations/empty-state'
import { FORM_COLOR_CLASSES } from '@/components/reservations/form-colors'
import { ReservationDetails } from '@/components/reservations/reservation-details'
import { AppLink } from '@/components/ui/app-link'
import { sortByTime } from '@/domain/reservations/day-schedule'
import { getAgendaItem } from '@/domain/reservations/reservation-agenda'
import { STATUS_LABELS } from '@/domain/reservations/reservation-status.constants'
import { formatWeekdayAndDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const MAX_PER_DAY = 4

function DayCard({ data, reservations }: DayGroup) {
  const items = sortByTime(reservations)
    .slice(0, MAX_PER_DAY)
    .map((item) => ({ ...item, title: getAgendaItem(item.reservation).title }))
  const hidden = reservations.length - MAX_PER_DAY

  return (
    <article className="min-w-0 overflow-hidden rounded-xl border bg-card">
      <header className="flex items-center justify-between gap-4 border-b bg-muted px-5 py-3">
        <h3 className="font-semibold">{formatWeekdayAndDate(data)}</h3>
        <span className="text-xs text-muted-foreground">
          {reservations.length}{' '}
          {reservations.length === 1 ? 'reserva' : 'reservas'}
        </span>
      </header>
      <ul className="divide-y">
        {items.map(({ reservation, range, title }) => (
          <li
            key={reservation.token}
            className="flex items-center gap-4 px-5 py-3.5"
          >
            <span className="w-20 shrink-0 text-sm font-medium tabular-nums">
              {range.label}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-medium">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 shrink-0 rounded-full',
                    FORM_COLOR_CLASSES[reservation.form.cor],
                  )}
                />
                <span className="truncate">{title}</span>
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {title !== reservation.ambiente && `${reservation.ambiente} · `}
                {reservation.professor?.name}
                {reservation.status === STATUS_LABELS.AGUARDANDO_CONFIRMACAO &&
                  ' · Aguardando'}
              </p>
            </div>
            <ReservationDetails reservation={reservation} canReview />
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <p className="border-t px-5 py-2.5 text-sm text-muted-foreground">
          Mais {hidden} nesse dia
        </p>
      )}
    </article>
  )
}

export function UpcomingDays({ days }: { days: DayGroup[] }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="font-semibold">Próximas reservas</h2>
        <AppLink
          href="/administracao/reservas"
          className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Ver todas <ArrowRight className="size-4" />
        </AppLink>
      </div>
      {days.length > 0 ? (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {days.map((day) => (
            <DayCard key={day.data} {...day} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border bg-card">
          <EmptyState
            title="Nada marcado para os próximos dias"
            description="As reservas a partir de amanhã aparecem aqui."
          />
        </div>
      )}
    </section>
  )
}
