export const PAGE_SIZE = 10

export function paginate<T>(items: T[], page: number, pageSize = PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(1, page), pageCount)
  const start = (current - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    pageCount,
    first: items.length && start + 1,
    last: Math.min(start + pageSize, items.length),
    total: items.length,
  }
}

export function getPageNumbers(
  page: number,
  pageCount: number,
): (number | null)[] {
  const shown = [1, page - 1, page, page + 1, pageCount].filter(
    (number) => number >= 1 && number <= pageCount,
  )
  const numbers = [...new Set(shown)].sort((a, b) => a - b)
  return numbers.flatMap((number, index) =>
    index > 0 && number - numbers[index - 1] > 1 ? [null, number] : [number],
  )
}

export type SortGetters<T> = Record<string, (item: T) => string>

export function sortItems<T>(
  items: T[],
  sort: string,
  getters: SortGetters<T>,
) {
  const isDescending = sort.startsWith('-')
  const getValue: ((item: T) => string) | undefined =
    getters[isDescending ? sort.slice(1) : sort]
  if (!getValue) return items
  const compare = (a: T, b: T) =>
    getValue(a).localeCompare(getValue(b), 'pt-BR', { numeric: true })
  return [...items].sort((a, b) =>
    isDescending ? compare(b, a) : compare(a, b),
  )
}
