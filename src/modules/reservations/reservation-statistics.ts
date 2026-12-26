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
    .filter(({ data }) => data <= today)
    .sort((a, b) => b.data.localeCompare(a.data))
  const upcoming = reservations
    .filter(({ data }) => data > today)
    .filter(isActive)
    .sort((a, b) => a.data.localeCompare(b.data))

  return {
    past,
    upcoming,
    agenda: [
      ...past.filter(({ data }) => data === today).filter(isActive),
      ...upcoming,
    ],
    history: past.filter(({ data }) => data < today),
    total: reservations.length,
    requestedThisMonth: reservations.filter(
      ({ solicitadaEm }) => solicitadaEm.slice(0, 7) === today.slice(0, 7),
    ).length,
    awaiting: countByStatus(upcoming, STATUS_LABELS.AGUARDANDO_CONFIRMACAO),
    confirmed: countByStatus(upcoming, STATUS_LABELS.CONFIRMADO),
    completed: past.filter(isActive).length,
    byType: forms
      .map(({ id, nome, cor, ativo }) => ({
        id,
        nome,
        cor,
        ativo,
        count: reservations.filter(({ form }) => form.id === id).length,
      }))
      .filter(({ ativo, count }) => ativo || count > 0),
  }
}

export type ReservationStatistics = ReturnType<typeof buildStatistics>
export type StatisticsByType = ReservationStatistics['byType'][number]
