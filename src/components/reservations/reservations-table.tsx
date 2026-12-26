import type { ReactNode } from 'react'
import type { Reservation } from '@/types/reservation.types'
import type { SortGetters } from '@/utils/paging'
import type { Selection } from '@/hooks/use-selection'
import type { SortDirection } from '@/hooks/use-table'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  getAnswerByRole,
  getDetails,
} from '@/modules/reservations/reservation-answers'
import { formatData } from '@/utils/format'
import { cn } from '@/utils/cn'
import { FORM_COLOR_CLASSES } from '@/constants/form-colors.constants'
import { StatusBadge } from './status-badge'

const COLUMNS = {
  room: 'Ambiente',
  requester: 'Solicitante',
  type: 'Tipo',
  date: 'Data',
  token: 'Código',
  status: 'Status',
}

export const RESERVATION_SORT: SortGetters<Reservation> = {
  room: ({ room }) => room,
  requester: ({ requester }) => requester?.name ?? '',
  type: ({ form }) => form.name,
  date: ({ date }) => date,
  token: ({ token }) => token,
  status: ({ status }) => status,
}

const getDetailText = (reservation: Reservation) =>
  [getAnswerByRole(reservation, 'titulo'), ...getDetails(reservation)]
    .filter(Boolean)
    .join(' · ')

interface SelectPageProps {
  tokens: string[]
  selection: Selection
}

function SelectPage({ tokens, selection }: SelectPageProps) {
  const count = tokens.filter(selection.isSelected).length
  const isAll = count === tokens.length
  return (
    <Checkbox
      aria-label="Selecionar os pedidos desta página"
      checked={isAll || (count > 0 && 'indeterminate')}
      onCheckedChange={() => selection.toggle(tokens, !isAll)}
    />
  )
}

interface ReservationsTableProps {
  reservations: Reservation[]
  showsRequester?: boolean
  getSortProps?: (column: string) => {
    sortDirection?: SortDirection
    onSort?: () => void
  }
  selection?: Selection
  renderAction?: (reservation: Reservation) => ReactNode
}

export function ReservationsTable({
  reservations,
  showsRequester = false,
  getSortProps = () => ({}),
  selection,
  renderAction,
}: ReservationsTableProps) {
  const columns = Object.entries(COLUMNS).filter(
    ([column]) => showsRequester || column !== 'requester',
  )

  return (
    <Table className="min-w-[760px]">
      <TableHeader>
        <TableRow>
          {selection && (
            <TableHead className="w-10 pr-0">
              <SelectPage
                tokens={reservations.map(({ token }) => token)}
                selection={selection}
              />
            </TableHead>
          )}
          {columns.map(([column, label]) => (
            <TableHead key={column} {...getSortProps(column)}>
              {label}
            </TableHead>
          ))}
          {renderAction && (
            <TableHead className="sticky right-0 bg-muted">
              <span className="sr-only">Ações</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {reservations.map((reservation) => (
          <TableRow
            key={reservation.token}
            data-selected={
              selection?.isSelected(reservation.token) || undefined
            }
            className="data-selected:bg-primary/5"
          >
            {selection && (
              <TableCell className="w-10 pr-0">
                <Checkbox
                  aria-label={`Selecionar o pedido ${reservation.token}`}
                  checked={selection.isSelected(reservation.token)}
                  onCheckedChange={(isSelected) =>
                    selection.toggle([reservation.token], isSelected === true)
                  }
                />
              </TableCell>
            )}
            <TableCell>
              <span className="block font-medium">{reservation.room}</span>
              <span className="block text-muted-foreground">
                {getDetailText(reservation)}
              </span>
            </TableCell>
            {showsRequester && (
              <TableCell>
                <span className="block">{reservation.requester?.name}</span>
                <span className="block text-muted-foreground">
                  {reservation.requester?.email}
                </span>
              </TableCell>
            )}
            <TableCell>
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    'size-2 shrink-0 rounded-full',
                    FORM_COLOR_CLASSES[reservation.form.color],
                  )}
                />
                {reservation.form.name}
              </span>
            </TableCell>
            <TableCell className="tabular-nums">
              {formatData(reservation.date)}
            </TableCell>
            <TableCell className="whitespace-nowrap font-mono text-[0.8125rem]">
              {reservation.token}
            </TableCell>
            <TableCell>
              <StatusBadge status={reservation.status} />
            </TableCell>
            {renderAction && (
              <TableCell align="right" className="sticky right-0 bg-card">
                {renderAction(reservation)}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
