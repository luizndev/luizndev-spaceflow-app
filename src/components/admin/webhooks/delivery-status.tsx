import {
  DELIVERY_STATUS,
  type DeliveryStatus as Status,
} from '@/domain/webhooks/webhook.schema'
import { cn } from '@/lib/utils'

const COLORS: Record<Status, string> = {
  PENDENTE:
    'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300',
  ENTREGUE:
    'bg-green-100 text-green-900 dark:bg-green-400/15 dark:text-green-300',
  FALHOU: 'bg-red-100 text-red-900 dark:bg-red-400/15 dark:text-red-300',
}

interface DeliveryStatusProps {
  status: Status
  statusCode: number | null
}

export function DeliveryStatus({ status, statusCode }: DeliveryStatusProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium',
        COLORS[status],
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {DELIVERY_STATUS[status]}
      {statusCode && (
        <span className="font-mono tabular-nums">{statusCode}</span>
      )}
    </span>
  )
}
