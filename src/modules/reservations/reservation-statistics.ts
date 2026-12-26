import type { FormSummary, Reservation } from '@/types/reservation.types'
import {
  STATUS_LABELS,
  type StatusLabel,
} from '@/constants/reservation-status.constants'

const countByStatus = (reservations: Reservation[], status: StatusLabel) =>
  reservations.filter((reservation) => reservation.status === status).length

export function buildStatistics(
  reservations: Reservation[],
  today: string,
  forms: FormSummary[],
) {
  const isActive = ({ status }: Reservation) => status !== STATUS_LABELS.NEGADO
  const past = reservations
    .filter(({ date }) => date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))
  const upcoming = reservations
    .filter(({ date }) => date > today)
    .filter(isActive)
    .sort((a, b) => a.date.localeCompare(b.date))

  return {
    past,
    upcoming,
    agenda: [
      ...past.filter(({ date }) => date === today).filter(isActive),
      ...upcoming,
    ],
    history: past.filter(({ date }) => date < today),
    total: reservations.length,
    requestedThisMonth: reservations.filter(
      ({ requestedAt }) => requestedAt.slice(0, 7) === today.slice(0, 7),
    ).length,
    awaiting: countByStatus(upcoming, STATUS_LABELS.AGUARDANDO_CONFIRMACAO),
    confirmed: countByStatus(upcoming, STATUS_LABELS.CONFIRMADO),
    completed: past.filter(isActive).length,
    byType: forms
      .map(({ id, name, color, isActive }) => ({
        id,
        name,
        color,
        isActive,
        count: reservations.filter(({ form }) => form.id === id).length,
      }))
      .filter(({ isActive, count }) => isActive || count > 0),
  }
}

export type ReservationStatistics = ReturnType<typeof buildStatistics>
export type StatisticsByType = ReservationStatistics['byType'][number]
