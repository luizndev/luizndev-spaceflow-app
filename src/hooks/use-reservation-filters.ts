import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'
import {
  FILTER_NAMES,
  type FilterName,
} from '@/modules/reservations/reservation-search'

const TEXT = parseAsString.withDefault('')

const PARSERS = {
  busca: TEXT,
  de: TEXT,
  ate: TEXT,
  ambiente: TEXT,
  tipo: TEXT,
  status: TEXT,
  pagina: parseAsInteger,
} satisfies Record<FilterName | 'pagina', unknown>

export function useReservationFilters() {
  const [filters, setFilters] = useQueryStates(PARSERS)

  return {
    filters,
    activeCount: FILTER_NAMES.filter((name) => filters[name]).length,
    setFilter: (name: FilterName, value: string) =>
      setFilters({ [name]: value || null, pagina: null }),
    clearFilters: () => setFilters(null),
  }
}

export type ReservationFiltersState = ReturnType<typeof useReservationFilters>
