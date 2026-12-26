import type { SortDirection } from '@/hooks/use-table'
import type { ComponentProps } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' }
type Align = keyof typeof ALIGN

export function Table({
  className,
  children,
  ...props
}: ComponentProps<'table'>) {
  return (
    <div className="relative w-full overflow-hidden rounded-xl border bg-card shadow-xs">
      <div className="w-full overflow-x-auto">
        <table
          className={cn('w-full border-collapse text-left text-sm', className)}
          {...props}
        >
          {children}
        </table>
      </div>
    </div>
  )
}

export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead className={cn('border-b bg-muted', className)} {...props} />
}

export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody className={cn('divide-y', className)} {...props} />
}

export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      className={cn('transition-colors [tbody_&]:hover:bg-muted/50', className)}
      {...props}
    />
  )
}

const SORT_ICONS = { asc: ArrowUp, desc: ArrowDown }
const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const

export function TableHead({
  className,
  align = 'left',
  sortDirection,
  onSort,
  children,
  ...props
}: Omit<ComponentProps<'th'>, 'align'> & {
  align?: Align
  sortDirection?: SortDirection
  onSort?: () => void
}) {
  const Icon = sortDirection ? SORT_ICONS[sortDirection] : ArrowUpDown

  return (
    <th
      aria-sort={onSort && (sortDirection ? ARIA_SORT[sortDirection] : 'none')}
      className={cn(
        'h-11 whitespace-nowrap px-4 align-middle text-xs font-semibold text-muted-foreground',
        ALIGN[align],
        className,
      )}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className="-mx-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-1.5 py-1 outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {children}
          <Icon
            aria-hidden="true"
            className={cn(
              'size-3.5',
              sortDirection ? 'text-foreground' : 'opacity-40',
            )}
          />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

export function TableCell({
  className,
  align = 'left',
  ...props
}: Omit<ComponentProps<'td'>, 'align'> & { align?: Align }) {
  return (
    <td
      className={cn('px-4 py-3.5 align-middle', ALIGN[align], className)}
      {...props}
    />
  )
}
