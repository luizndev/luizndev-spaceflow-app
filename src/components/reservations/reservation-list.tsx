'use client'

import type { Reservation } from '@/types/reservation.types'
import { Pagination } from '@/components/ui/pagination'
import { filterReservations } from '@/modules/reservations/reservation-search'
import { useReservationFilters } from '@/hooks/use-reservation-filters'
import { useSelection } from '@/hooks/use-selection'
import { useTable } from '@/hooks/use-table'
import { EmptyState } from '@/components/ui/empty-state'
import { ReservationDetails } from './reservation-details'
import { ReservationFilters } from './reservation-filters'
import { RESERVATION_SORT, ReservationsTable } from './reservations-table'
import { SelectionBar } from './selection-bar'

interface ReservationListProps {
  reservations: Reservation[]
  canReview?: boolean
}

export function ReservationList({
  reservations,
  canReview = false,
}: ReservationListProps) {
  const { filters, ...actions } = useReservationFilters()
  const results = filterReservations(reservations, filters)
  const { rows, sorted, getSortProps, pagination } = useTable(
    results,
    RESERVATION_SORT,
  )
  const selection = useSelection(sorted.map(({ token }) => token))

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ReservationFilters
        reservations={reservations}
        resultCount={results.length}
        filters={filters}
        {...actions}
      />
      {results.length > 0 ? (
        <>
          <ReservationsTable
            reservations={rows}
            showsProfessor={canReview}
            getSortProps={getSortProps}
            selection={selection}
            renderAction={(reservation) => (
              <ReservationDetails
                reservation={reservation}
                canReview={canReview}
              />
            )}
          />
          <Pagination {...pagination} />
          <SelectionBar
            tokens={selection.selected}
            total={results.length}
            onSelectAll={selection.selectAll}
            onClear={selection.clear}
          />
        </>
      ) : (
        <EmptyState
          title="Nada encontrado com esses filtros"
          description="Mude a pesquisa ou use Limpar filtros para ver todas."
        />
      )}
    </div>
  )
}
