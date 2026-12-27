import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'
import {
  FILTER_NAMES,
  type FilterName,
} from '@/modules/reservations/reservation-search'

const TEXT = parseAsString.withDefault('')

const PARSERS = {
  search: TEXT,
  from: TEXT,
  to: TEXT,
  room: TEXT,
  type: TEXT,
  status: TEXT,
  page: parseAsInteger,
} satisfies Record<FilterName | 'page', unknown>

export function useReservationFilters() {
  const [filters, setFilters] = useQueryStates(PARSERS)

  return {
    filters,
    activeCount: FILTER_NAMES.filter((name) => filters[name]).length,
    setFilter: (name: FilterName, value: string) =>
      setFilters({ [name]: value || null, page: null }),
    clearFilters: () => setFilters(null),
  }
}

export type ReservationFiltersState = ReturnType<typeof useReservationFilters>
