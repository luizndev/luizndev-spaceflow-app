import type { DeliveryHistoryItem } from '@/services/admin.service'
import { ChevronDown, RefreshCw, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useDeliveries } from '@/hooks/use-deliveries'
import { formatDateTime } from '@/lib/format'
import { DeliveryStatus } from './delivery-status'

interface DeliveryProps {
  delivery: DeliveryHistoryItem
  isResending: boolean
  onResend: (id: string) => void
}

function Delivery({ delivery, isResending, onResend }: DeliveryProps) {
  const { id, event, payload, status, statusCode, attempts, error, createdAt } =
    delivery

  return (
    <li className="rounded-lg border">
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg px-4 py-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <DeliveryStatus status={status} statusCode={statusCode} />
          <span className="font-mono text-xs">{event}</span>
          <span className="ml-auto tabular-nums text-muted-foreground">
            {formatDateTime(new Date(createdAt))}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="flex flex-col gap-3 border-t px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span
              className={
                error
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-muted-foreground'
              }
            >
              {error || (attempts === 0 ? 'Ainda não enviado' : 'Recebido')}
              {attempts > 1 && ` · ${attempts} tentativas`}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isResending}
              onClick={() => onResend(id)}
            >
              <RotateCcw className={isResending ? 'animate-spin' : undefined} />{' '}
              Reenviar
            </Button>
          </div>
          <pre className="max-h-72 overflow-auto rounded-md bg-muted p-3 font-mono text-xs leading-relaxed">
            {JSON.stringify({ id, ...payload }, null, 2)}
          </pre>
        </div>
      </details>
    </li>
  )
}

interface DeliveryHistoryProps {
  webhook: { id: string; name: string }
  onClose: () => void
}

export function DeliveryHistory({ webhook, onClose }: DeliveryHistoryProps) {
  const { deliveries, resendingId, load, resend } = useDeliveries(webhook.id)

  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
      }}
    >
      <DialogContent className="flex max-h-[92svh] flex-col sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Envios de {webhook.name}</DialogTitle>
          <DialogDescription>
            Os 20 últimos. Abra um envio para ver exatamente o que foi mandado.
          </DialogDescription>
        </DialogHeader>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={load}
          className="self-start"
        >
          <RefreshCw /> Atualizar
        </Button>
        <div aria-live="polite" className="min-h-24 min-w-0 overflow-y-auto">
          {deliveries === null && (
            <p className="text-sm text-muted-foreground">Carregando…</p>
          )}
          {deliveries?.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nada enviado ainda. Use Testar para mandar o primeiro.
            </p>
          )}
          {deliveries && deliveries.length > 0 && (
            <ul className="flex flex-col gap-2 p-1">
              {deliveries.map((delivery) => (
                <Delivery
                  key={delivery.id}
                  delivery={delivery}
                  isResending={resendingId === delivery.id}
                  onResend={resend}
                />
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
