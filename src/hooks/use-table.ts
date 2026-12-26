import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'
import { paginate, type SortGetters, sortItems } from '@/domain/tables/paging'

const PARSERS = {
  pagina: parseAsInteger.withDefault(1),
  ordem: parseAsString.withDefault(''),
}

export type SortDirection = 'asc' | 'desc'

function getDirection(sort: string, column: string): SortDirection | undefined {
  if (sort === column) return 'asc'
  return sort === `-${column}` ? 'desc' : undefined
}

export function useTable<T>(items: T[], getters: SortGetters<T>) {
  const [{ pagina, ordem }, setTable] = useQueryStates(PARSERS)
  const sorted = sortItems(items, ordem, getters)
  const { items: rows, ...paging } = paginate(sorted, pagina)

  const getNextSort = (column: string) =>
    ordem === column ? `-${column}` : null
  const getSortProps = (column: string) => ({
    sortDirection: getDirection(ordem, column),
    onSort: () =>
      setTable({
        ordem: ordem.endsWith(column) ? getNextSort(column) : column,
        pagina: null,
      }),
  })

  return {
    rows,
    sorted,
    getSortProps,
    pagination: {
      ...paging,
      onChange: (page: number) => setTable({ pagina: page }),
    },
  }
}
