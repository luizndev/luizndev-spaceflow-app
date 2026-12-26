import type {
  CampusClock,
  ManagedForm,
  PlacedReservation,
  Reservation,
} from '@/types/reservation.types'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { parseAsString, useQueryState } from 'nuqs'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { FORM_COLOR_CLASSES } from '@/constants/form-colors.constants'
import {
  buildDayRows,
  getDayBounds,
  getMoment,
  type Moment,
  toTime,
} from '@/modules/reservations/day-schedule'
import { getAgendaItem } from '@/modules/reservations/reservation-agenda'
import { addDays } from '@/modules/reservations/reservation-dates'
import { STATUS_LABELS } from '@/constants/reservation-status.constants'
import { formatWeekdayAndDate } from '@/utils/format'
import { cn } from '@/utils/cn'
import { SelectedReservation } from './selected-reservation'

const LANE_HEIGHT = 48
const LANE_GAP = 6

type ToPercent = (minutes: number) => number

function createScale({ start, end }: ReturnType<typeof getDayBounds>) {
  const hours = Array.from(
    { length: Math.floor((end - start) / 60) + 1 },
    (_, index) => start + index * 60,
  )
  const toPercent: ToPercent = (minutes) =>
    ((minutes - start) / (end - start)) * 100
  return { hours, toPercent }
}

interface BlockProps extends PlacedReservation {
  moment: Moment
  isSelected: boolean
  toPercent: ToPercent
  onSelect: () => void
}

function Block({
  reservation,
  range,
  lane,
  moment,
  isSelected,
  toPercent,
  onSelect,
}: BlockProps) {
  const { title } = getAgendaItem(reservation)
  const details = [
    range.label,
    title !== reservation.ambiente && reservation.ambiente,
  ]
    .filter(Boolean)
    .join(' · ')
  const isConfirmed = reservation.status === STATUS_LABELS.CONFIRMADO
  const color = FORM_COLOR_CLASSES[reservation.form.cor]

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={`${title}, ${details}, ${reservation.status}`}
      title={`${title} · ${details}`}
      onClick={onSelect}
      style={{
        left: `${toPercent(range.start)}%`,
        width: `calc(${toPercent(range.end) - toPercent(range.start)}% - 4px)`,
        top: LANE_GAP + lane * (LANE_HEIGHT + LANE_GAP),
        height: LANE_HEIGHT,
      }}
      className={cn(
        'absolute z-10 cursor-pointer overflow-hidden rounded-lg border bg-card px-3 text-left outline-none transition-[opacity,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50',
        !isConfirmed && 'border-dashed border-foreground/35',
        moment === 'ENCERRADA' && 'opacity-50',
        isSelected && 'opacity-100 ring-2 ring-primary',
      )}
    >
      {isConfirmed && (
        <span
          aria-hidden="true"
          className={cn('absolute inset-0 opacity-15 dark:opacity-25', color)}
        />
      )}
      <span
        aria-hidden="true"
        className={cn('absolute inset-y-0 left-0 w-1', color)}
      />
      <span className="relative block truncate text-sm font-medium">
        {title}
      </span>
      <span className="relative block truncate text-xs text-muted-foreground">
        {details}
      </span>
    </button>
  )
}

function Legend() {
  const items: [label: string, style: string][] = [
    ['Confirmada', 'border bg-foreground/15'],
    ['Aguardando', 'border border-dashed border-foreground/50'],
    ['Encerrada', 'border bg-foreground/15 opacity-40'],
  ]
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map(([label, style]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn('h-3 w-5 rounded-sm', style)}
          />
          {label}
        </li>
      ))}
    </ul>
  )
}

interface DayRulerProps {
  day: string
  items: Reservation[]
  forms: ManagedForm[]
  clock: CampusClock
}

export function DayRuler({ day, items, forms, clock }: DayRulerProps) {
  const [isLoading, startTransition] = useTransition()
  const [, setDay] = useQueryState(
    'dia',
    parseAsString.withOptions({ shallow: false, startTransition }),
  )
  const [selectedToken, setSelectedToken] = useState<string | null>(null)

  const rows = buildDayRows(items, forms).map((row) => ({
    ...row,
    items: row.items.map((item) => ({
      ...item,
      moment: getMoment(item.reservation, item.range, clock),
    })),
  }))
  const bounds = getDayBounds(rows)
  const { hours, toPercent } = createScale(bounds)
  const all = rows.flatMap((row) => row.items)
  const selected =
    all.find(({ reservation }) => reservation.token === selectedToken) ??
    all.find(({ moment }) => moment === 'AGORA') ??
    all.find(({ moment }) => moment === 'DEPOIS') ??
    all[0]
  const isToday = day === clock.today
  const showsNow =
    isToday && clock.minutes >= bounds.start && clock.minutes <= bounds.end
  const goTo = (date: string) => setDay(date === clock.today ? null : date)

  return (
    <section
      aria-labelledby="regua"
      aria-busy={isLoading}
      className="min-w-0 overflow-hidden rounded-xl border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-5">
        <div>
          <h2 id="regua" className="text-lg font-semibold tracking-[-0.02em]">
            Régua do dia
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isToday && 'Hoje · '}
            {formatWeekdayAndDate(day)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isToday && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isLoading}
              onClick={() => goTo(clock.today)}
            >
              Voltar para hoje
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Dia anterior"
            disabled={isLoading}
            onClick={() => goTo(addDays(day, -1))}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Próximo dia"
            disabled={isLoading}
            onClick={() => goTo(addDays(day, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'max-h-[32rem] overflow-auto border-y transition-opacity',
          isLoading && 'opacity-50',
        )}
      >
        <div className="min-w-[860px]">
          <div className="sticky top-0 z-30 flex border-b bg-muted text-xs text-muted-foreground">
            <span className="sticky left-0 z-10 w-44 shrink-0 bg-muted px-5 py-2 font-medium">
              Tipo
            </span>
            <div aria-hidden="true" className="relative mr-4 flex-1">
              {hours.map((minutes) => (
                <span
                  key={minutes}
                  className="absolute top-2 pl-1 tabular-nums"
                  style={{ left: `${toPercent(minutes)}%` }}
                >
                  {toTime(minutes).slice(0, 2)}h
                </span>
              ))}
            </div>
          </div>
          {rows.map(({ form, items: blocks, laneCount }) => (
            <div
              key={form.id}
              role="group"
              aria-label={form.nome}
              className="flex border-b last:border-b-0"
            >
              <div className="sticky left-0 z-20 flex w-44 shrink-0 items-center gap-2 border-r bg-card px-5 py-3 text-sm font-medium">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 shrink-0 rounded-full',
                    FORM_COLOR_CLASSES[form.cor],
                  )}
                />
                {form.nome}
              </div>
              <div
                className="relative mr-4 flex-1"
                style={{
                  height:
                    Math.max(laneCount, 1) * (LANE_HEIGHT + LANE_GAP) +
                    LANE_GAP,
                }}
              >
                {hours.map((minutes) => (
                  <span
                    key={minutes}
                    aria-hidden="true"
                    className="absolute inset-y-0 border-l border-border/60"
                    style={{ left: `${toPercent(minutes)}%` }}
                  />
                ))}
                {blocks.length === 0 && (
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 bg-card px-1 text-sm text-muted-foreground">
                    Nada marcado
                  </span>
                )}
                {blocks.map((block) => (
                  <Block
                    key={block.reservation.token}
                    {...block}
                    isSelected={block === selected}
                    toPercent={toPercent}
                    onSelect={() => setSelectedToken(block.reservation.token)}
                  />
                ))}
                {showsNow && (
                  <span
                    aria-hidden="true"
                    data-testid="agora"
                    className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-red-500"
                    style={{ left: `${toPercent(clock.minutes)}%` }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Legend />
        {showsNow && (
          <p className="flex items-center gap-1.5 text-xs font-medium tabular-nums">
            <span aria-hidden="true" className="h-3 w-0.5 bg-red-500" /> Agora,{' '}
            {toTime(clock.minutes)}
          </p>
        )}
      </div>
      {selected && <SelectedReservation {...selected} />}
    </section>
  )
}
