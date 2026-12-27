import type { DayGroup } from '@/types/reservation.types'
import { getAgendaItem } from '@/modules/reservations/reservation-agenda'
import { formatWeekdayAndDate } from '@/utils/format'
import { cn } from '@/utils/cn'
import { StatusBadge } from '@/components/reservations/status-badge'
import { FORM_COLOR_CLASSES } from '@/constants/form-colors.constants'

interface AgendaProps {
  days: DayGroup[]
  today: string
}

export function Agenda({ days, today }: AgendaProps) {
  return days.map(({ date, reservations }) => (
    <section key={date}>
      <h3 className="border-y bg-muted px-5 py-2 text-xs font-medium text-muted-foreground">
        {date === today && 'Hoje · '}
        {formatWeekdayAndDate(date)}
      </h3>
      <ul className="divide-y">
        {reservations.map((reservation) => {
          const { period, title, details } = getAgendaItem(reservation)
          return (
            <li
              key={reservation.token}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4"
            >
              <span className="w-20 shrink-0 text-sm font-medium">
                {period}
              </span>
              <div className="min-w-0 flex-1 basis-52">
                <p className="font-medium">{title}</p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span
                    className={cn(
                      'size-2 shrink-0 rounded-full',
                      FORM_COLOR_CLASSES[reservation.form.color],
                    )}
                  />
                  {details.join(' · ')}
                </p>
              </div>
              <StatusBadge status={reservation.status} />
            </li>
          )
        })}
      </ul>
    </section>
  ))
}
