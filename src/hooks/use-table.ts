import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs'
import { paginate, type SortGetters, sortItems } from '@/utils/paging'

const PARSERS = {
  page: parseAsInteger.withDefault(1),
  sort: parseAsString.withDefault(''),
}

export type SortDirection = 'asc' | 'desc'

function getDirection(sort: string, column: string): SortDirection | undefined {
  if (sort === column) return 'asc'
  return sort === `-${column}` ? 'desc' : undefined
}

export function useTable<T>(items: T[], getters: SortGetters<T>) {
  const [{ page, sort }, setTable] = useQueryStates(PARSERS)
  const sorted = sortItems(items, sort, getters)
  const { items: rows, ...paging } = paginate(sorted, page)

  const getNextSort = (column: string) =>
    sort === column ? `-${column}` : null
  const getSortProps = (column: string) => ({
    sortDirection: getDirection(sort, column),
    onSort: () =>
      setTable({
        sort: sort.endsWith(column) ? getNextSort(column) : column,
        page: null,
      }),
  })

  return {
    rows,
    sorted,
    getSortProps,
    pagination: {
      ...paging,
      onChange: (page: number) => setTable({ page }),
    },
  }
}
