'use client'

import type { Day } from 'date-fns'
import type { ComponentProps } from 'react'
import { ptBR } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import { cn } from '@/lib/utils'

const CELL = 'h-8 w-9 shrink-0 p-0 text-center'
const ARROW =
  'flex size-8 cursor-pointer items-center justify-center rounded-full border text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-30'

const CLASS_NAMES = {
  root: 'w-fit p-3',
  months: 'relative',
  month: 'flex flex-col gap-2',
  month_caption: 'flex h-8 items-center pl-3',
  caption_label:
    'text-[0.9375rem] font-semibold tracking-[-0.02em] first-letter:uppercase',
  nav: 'absolute right-0 top-0 z-10 flex gap-1.5',
  button_previous: ARROW,
  button_next: ARROW,
  month_grid: 'border-collapse',
  weekdays: 'flex',
  weekday:
    'flex h-7 w-9 shrink-0 items-center justify-center text-xs font-medium text-muted-foreground',
  week: 'flex',
  day: CELL,
  day_button:
    'relative mx-auto flex size-8 cursor-pointer items-center justify-center rounded-full text-sm font-medium tabular-nums outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-default',
  selected:
    '[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary',
  today:
    '[&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:size-1 [&>button]:after:rounded-full [&>button]:after:bg-current',
  disabled:
    '[&>button]:pointer-events-none [&>button]:font-normal [&>button]:text-muted-foreground/45',
  hidden: 'invisible',
  footer:
    'mt-2 max-w-63 border-t px-1 pt-2 text-xs leading-relaxed text-muted-foreground',
}

function Chevron({
  orientation,
}: {
  orientation?: 'up' | 'down' | 'left' | 'right'
}) {
  const Icon = orientation === 'left' ? ChevronLeft : ChevronRight
  return <Icon className="size-4" />
}

export function Calendar({
  className,
  classNames,
  ...props
}: ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      data-slot="calendar"
      locale={ptBR}
      fixedWeeks
      className={className}
      classNames={{
        ...CLASS_NAMES,
        ...classNames,
        root: cn(CLASS_NAMES.root, classNames?.root),
      }}
      formatters={{
        formatWeekdayName: (day) =>
          ptBR.localize
            .day(day.getDay() as Day, { width: 'short' })
            .slice(0, 3),
      }}
      components={{ Chevron }}
      {...props}
    />
  )
}
