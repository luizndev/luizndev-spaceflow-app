import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getPageNumbers } from '@/domain/tables/paging'
import { Button } from './button'

export interface PaginationProps {
  page: number
  pageCount: number
  first: number
  last: number
  total: number
  onChange: (page: number) => void
}

export function Pagination({
  page,
  pageCount,
  first,
  last,
  total,
  onChange,
}: PaginationProps) {
  if (total === 0) return null

  return (
    <nav
      aria-label="Páginas"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm tabular-nums text-muted-foreground">
        {first} a {last} de {total}
      </p>
      {pageCount > 1 && (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Página anterior"
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
          >
            <ChevronLeft />
          </Button>
          {getPageNumbers(page, pageCount).map((number, index) =>
            number === null ? (
              <span
                key={`salto-${index}`}
                aria-hidden="true"
                className="px-1 text-muted-foreground"
              >
                …
              </span>
            ) : (
              <Button
                key={number}
                type="button"
                size="icon"
                variant={number === page ? 'default' : 'ghost'}
                aria-label={`Página ${number}`}
                aria-current={number === page ? 'page' : undefined}
                onClick={() => onChange(number)}
                className="tabular-nums"
              >
                {number}
              </Button>
            ),
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Próxima página"
            disabled={page === pageCount}
            onClick={() => onChange(page + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </nav>
  )
}
