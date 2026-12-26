import type { DayGroup, Reservation } from '@/types/reservation.types'
import { getAnswerByRole, getDetails, getShift } from './reservation-answers'

const WHOLE_DAY = 'Dia todo'

export function groupByDay(reservations: Reservation[]): DayGroup[] {
  const days = new Map<string, Reservation[]>()
  reservations.forEach((reservation) => {
    days.set(reservation.data, [
      ...(days.get(reservation.data) ?? []),
      reservation,
    ])
  })
  return [...days].map(([data, items]) => ({ data, reservations: items }))
}

export function getAgendaItem(reservation: Reservation) {
  const { form, token, ambiente } = reservation
  const subject = getAnswerByRole(reservation, 'titulo')
  return {
    period:
      getShift(reservation)?.name ??
      (getAnswerByRole(reservation, 'periodo') || WHOLE_DAY),
    title: subject || ambiente,
    details: [
      form.nome,
      subject && ambiente,
      ...getDetails(reservation),
      token,
    ].filter((detail) => detail !== undefined && detail !== ''),
  }
}
