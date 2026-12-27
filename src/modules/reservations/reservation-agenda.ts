import type { DayGroup, Reservation } from '@/types/reservation.types'
import { getAnswerByRole, getDetails, getShift } from './reservation-answers'

const WHOLE_DAY = 'Dia todo'

export function groupByDay(reservations: Reservation[]): DayGroup[] {
  const days = new Map<string, Reservation[]>()
  reservations.forEach((reservation) => {
    days.set(reservation.date, [
      ...(days.get(reservation.date) ?? []),
      reservation,
    ])
  })
  return [...days].map(([date, items]) => ({ date, reservations: items }))
}

export function getAgendaItem(reservation: Reservation) {
  const { form, token, room } = reservation
  const subject = getAnswerByRole(reservation, 'titulo')
  return {
    period:
      getShift(reservation)?.name ??
      (getAnswerByRole(reservation, 'periodo') || WHOLE_DAY),
    title: subject || room,
    details: [
      form.name,
      subject && room,
      ...getDetails(reservation),
      token,
    ].filter((detail) => detail !== undefined && detail !== ''),
  }
}
