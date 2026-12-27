import type { Reservation } from '@/types/reservation.types'
import { keysOf } from '@/utils/object'
import { formatData } from '@/utils/format'
import { matchesWords } from '@/utils/search'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/constants/reservation-status.constants'

type Filter = (reservation: Reservation, value: string) => boolean

const matchesQuery: Filter = (
  { room, token, status, form, date, answers, requester },
  query,
) =>
  matchesWords(
    [
      room,
      token,
      status,
      form.name,
      formatData(date),
      requester?.name,
      requester?.email,
      ...answers.map(({ value }) => value),
    ],
    query,
  )

const FILTERS = {
  search: matchesQuery,
  from: ({ date }: Reservation, start: string) => date >= start,
  to: ({ date }: Reservation, end: string) => date <= end,
  room: (reservation: Reservation, room: string) => reservation.room === room,
  type: ({ form }: Reservation, formId: string) => form.id === formId,
  status: (reservation: Reservation, status: string) =>
    reservation.status === STATUS_LABELS[status as ReservationStatus],
} satisfies Record<string, Filter>

export type FilterName = keyof typeof FILTERS
export type ReservationFilterValues = Partial<Record<FilterName, string>>

export const FILTER_NAMES = keysOf(FILTERS)

export function filterReservations(
  reservations: Reservation[],
  filters: ReservationFilterValues,
) {
  const active = FILTER_NAMES.filter((name) => filters[name])
  return reservations.filter((reservation) =>
    active.every((name) => FILTERS[name](reservation, filters[name] ?? '')),
  )
}

const sortedUnique = (values: string[]) =>
  [...new Set(values)].sort((a, b) =>
    a.localeCompare(b, 'pt-BR', { numeric: true }),
  )

export function getFilterOptions(reservations: Reservation[]) {
  const forms = new Map(reservations.map(({ form }) => [form.id, form.name]))
  const statuses = new Set<string>(reservations.map(({ status }) => status))
  const dates = sortedUnique(reservations.map(({ date }) => date))

  return {
    rooms: sortedUnique(reservations.map(({ room }) => room)).map((room) => ({
      value: room,
      label: room,
    })),
    types: [...forms]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR')),
    status: Object.entries(STATUS_LABELS)
      .filter(([, label]) => statuses.has(label))
      .map(([value, label]) => ({ value, label })),
    firstDate: dates.at(0),
    lastDate: dates.at(-1),
  }
}
