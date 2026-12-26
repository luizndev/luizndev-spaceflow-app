'use client'

import type { Reservation } from '@/domain/reservations/reservation.types'
import { Check, Eye, type LucideIcon, Paperclip, Undo2, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { getReservationRows } from '@/domain/reservations/reservation-rows'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/domain/reservations/reservation-status.constants'
import { useAdminAction } from '@/hooks/use-admin-action'
import { changeReservationStatus } from '@/services/reservation.service'
import { PdfButtons } from './pdf-buttons'
import { StatusBadge } from './status-badge'

const DENY =
  'border-destructive/30 text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive dark:border-destructive/50 dark:text-red-400 dark:hover:bg-destructive/20 dark:hover:text-red-300'
interface ReviewAction {
  status: ReservationStatus
  label: string
  Icon: LucideIcon
  variant: 'outline' | 'default'
  className?: string
  message: string
}

const REVIEW_ACTIONS: ReviewAction[] = [
  {
    status: 'NEGADO',
    label: 'Negar',
    Icon: X,
    variant: 'outline',
    className: DENY,
    message: 'Pedido negado',
  },
  {
    status: 'AGUARDANDO_CONFIRMACAO',
    label: 'Voltar a aguardar',
    Icon: Undo2,
    variant: 'outline',
    message: 'Pedido voltou a aguardar',
  },
  {
    status: 'CONFIRMADO',
    label: 'Confirmar',
    Icon: Check,
    variant: 'default',
    message: 'Pedido confirmado',
  },
]

interface ReviewActionsProps {
  reservation: Reservation
  onDone: () => void
}

function ReviewActions({ reservation, onDone }: ReviewActionsProps) {
  const { isLoading, run } = useAdminAction()

  return (
    <div className="flex gap-2 max-sm:*:flex-1">
      {REVIEW_ACTIONS.filter(
        ({ status }) => STATUS_LABELS[status] !== reservation.status,
      ).map(({ status, label, Icon, variant, className, message }) => (
        <Button
          key={status}
          type="button"
          variant={variant}
          className={className}
          disabled={isLoading}
          onClick={async () => {
            if (
              await run(
                () => changeReservationStatus(reservation.token, status),
                message,
              )
            )
              onDone()
          }}
        >
          <Icon /> {label}
        </Button>
      ))}
    </div>
  )
}

interface ReservationDetailsProps {
  reservation: Reservation
  canReview?: boolean
}

export function ReservationDetails({
  reservation,
  canReview,
}: ReservationDetailsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { token, form, status, hasFile } = reservation

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`Ver o pedido ${token}`}
        >
          <Eye /> Ver
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92svh] overflow-y-auto pb-0 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{form.nome}</DialogTitle>
          <DialogDescription asChild>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono">{token}</span>
              <StatusBadge status={status} />
            </div>
          </DialogDescription>
        </DialogHeader>
        <dl className="divide-y border-t text-sm">
          {getReservationRows(reservation).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words text-right font-medium">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {hasFile && (
          <Button
            type="button"
            variant="outline"
            onClick={() => window.location.assign(`/api/roteiros/${token}`)}
          >
            <Paperclip /> Baixar o anexo
          </Button>
        )}
        <div className="sticky bottom-0 -mx-6 flex flex-col gap-2 border-t bg-background px-6 py-4 sm:flex-row sm:justify-between">
          <div className="flex gap-2 max-sm:*:flex-1">
            <PdfButtons tokens={[token]} />
          </div>
          {canReview && (
            <ReviewActions
              reservation={reservation}
              onDone={() => setIsOpen(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
