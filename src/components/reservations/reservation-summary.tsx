import { CalendarDays, Clock, type LucideIcon, Mail, Send } from 'lucide-react'
import { getAnswerIcon } from './answer-icons'
import type { Answer, Reservation } from '@/types/reservation.types'
import { cn } from '@/utils/cn'
import { formatData, formatWeekdayAndDate } from '@/utils/format'

const LONG_ANSWER = 34
const isLong = ({ value }: Answer) =>
  value.length > LONG_ANSWER || value.includes('\n')

interface HighlightProps {
  Icon: LucideIcon
  label: string
  value: string
  detail?: string
}

function Highlight({ Icon, label, value, detail }: HighlightProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-muted/70 p-4">
      <Icon
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-primary"
      />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-1">
          <span className="block font-semibold leading-tight tracking-[-0.02em]">
            {value}
          </span>
          {detail && (
            <span className="mt-1 block text-sm text-muted-foreground">
              {detail}
            </span>
          )}
        </dd>
      </div>
    </div>
  )
}

function AnswerItem({ answer }: { answer: Answer }) {
  const Icon = getAnswerIcon(answer.label)
  return (
    <div className={cn('flex gap-3', isLong(answer) && 'sm:col-span-2')}>
      <Icon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
      />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{answer.label}</dt>
        <dd className="mt-0.5 whitespace-pre-line break-words text-sm font-semibold">
          {answer.value}
        </dd>
      </div>
    </div>
  )
}

const getInitials = (name: string) => {
  const words = name.split(' ').filter(Boolean)
  return [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map((word) => word?.[0] ?? '')
    .join('')
    .toUpperCase()
}

export function ReservationSummary({
  reservation: { date, answers, requester, requestedAt },
}: {
  reservation: Reservation
}) {
  const shiftAnswer = answers.find(({ role }) => role === 'periodo')
  const shift = shiftAnswer?.shift

  return (
    <div className="flex flex-col gap-6">
      {requester && (
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary"
          >
            {getInitials(requester.name)}
          </span>
          <div className="min-w-0">
            <p className="font-semibold tracking-[-0.02em]">
              <span className="sr-only">Solicitante: </span>
              {requester.name}
            </p>
            <a
              href={`mailto:${requester.email}`}
              className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:underline"
            >
              <Mail aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{requester.email}</span>
            </a>
          </div>
        </div>
      )}
      <dl className="grid gap-3 sm:grid-cols-2">
        <Highlight
          Icon={CalendarDays}
          label="Data"
          value={formatWeekdayAndDate(date)}
          detail={formatData(date)}
        />
        {shiftAnswer && (
          <Highlight
            Icon={Clock}
            label={shiftAnswer.label}
            value={shift?.name ?? shiftAnswer.value}
            detail={shift && `${shift.startsAt} às ${shift.endsAt}`}
          />
        )}
      </dl>
      <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {answers
          .filter((answer) => answer !== shiftAnswer)
          .map((answer) => (
            <AnswerItem key={answer.id} answer={answer} />
          ))}
      </dl>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Send aria-hidden="true" className="size-3.5" />
        Pedido em {formatData(requestedAt)}
      </p>
    </div>
  )
}
