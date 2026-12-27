'use client'

import type { Reservation } from '@/types/reservation.types'
import { Check, Eye, type LucideIcon, Paperclip, Undo2, X } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { getPhotoUrl } from '@/modules/forms/form-photos'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/constants/reservation-status.constants'
import { useAdminAction } from '@/hooks/use-admin-action'
import { changeReservationStatus } from '@/services/reservation.service'
import { PdfButtons } from './pdf-buttons'
import { ReservationSummary } from './reservation-summary'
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
  const { token, form, status, room, photo, hasFile } = reservation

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
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogHeader className="relative h-44 shrink-0 justify-end gap-0 overflow-hidden p-6 text-left">
          <Image
            fill
            priority
            sizes="(min-width: 640px) 576px, 100vw"
            src={getPhotoUrl(photo)}
            alt=""
            className="object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-brand-midnight/90 via-brand-midnight/45 to-brand-midnight/10"
          />
          <DialogTitle className="relative text-2xl font-semibold leading-tight tracking-[-0.03em] text-white">
            {room}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="relative mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-white/85">
              <StatusBadge status={status} />
              <span className="font-semibold text-white">{token}</span>
              <span>{form.name}</span>
            </div>
          </DialogDescription>
          <DialogClose className="absolute right-4 top-4 grid size-9 cursor-pointer place-items-center rounded-full bg-brand-midnight/55 text-white outline-none transition-colors hover:bg-brand-midnight/80 focus-visible:ring-2 focus-visible:ring-white">
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">Fechar</span>
          </DialogClose>
        </DialogHeader>
        <div className="flex min-h-0 flex-col gap-6 overflow-y-auto p-6">
          <ReservationSummary reservation={reservation} />
          {hasFile && (
            <Button
              type="button"
              variant="outline"
              onClick={() => window.location.assign(`/api/roteiros/${token}`)}
            >
              <Paperclip /> Baixar o anexo
            </Button>
          )}
        </div>
        <div className="flex shrink-0 flex-col gap-2 border-t bg-background px-6 py-4 sm:flex-row sm:justify-between">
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
