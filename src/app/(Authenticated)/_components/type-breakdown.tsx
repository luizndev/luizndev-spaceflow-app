import type { StatisticsByType } from '@/modules/reservations/reservation-statistics'
import { cn } from '@/utils/cn'
import { FORM_COLOR_CLASSES } from '@/constants/form-colors.constants'

interface TypeBreakdownProps {
  items: StatisticsByType[]
  total: number
}

export function TypeBreakdown({ items, total }: TypeBreakdownProps) {
  const getShare = (count: number) => (total > 0 ? (count / total) * 100 : 0)

  return (
    <>
      <div
        aria-hidden="true"
        className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted"
      >
        {items
          .filter(({ count }) => count > 0)
          .map(({ id, color, count }) => (
            <span
              key={id}
              className={FORM_COLOR_CLASSES[color]}
              style={{ width: `${getShare(count)}%` }}
            />
          ))}
      </div>
      <ul className="mt-5 flex flex-col gap-3 text-sm">
        {items.map(({ id, name, color, count }) => (
          <li key={id} className="flex items-center gap-3">
            <span
              className={cn('size-2 rounded-full', FORM_COLOR_CLASSES[color])}
            />
            {name}
            <span className="ml-auto font-semibold tabular-nums">{count}</span>
            <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
              {Math.round(getShare(count))}%
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
