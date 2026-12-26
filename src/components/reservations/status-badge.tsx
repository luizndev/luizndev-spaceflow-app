import {
  STATUS_LABELS,
  type StatusLabel,
} from '@/domain/reservations/reservation-status.constants'
import { cn } from '@/lib/utils'

const STYLES: Record<StatusLabel, string> = {
  [STATUS_LABELS.CONFIRMADO]:
    'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-300',
  [STATUS_LABELS.NEGADO]:
    'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300',
  [STATUS_LABELS.AGUARDANDO_CONFIRMACAO]:
    'bg-yellow-100 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-300',
}

export function StatusBadge({ status }: { status: StatusLabel }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium',
        STYLES[status],
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  )
}
