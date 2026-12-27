import { parseAsString, useQueryState } from 'nuqs'

export function useFormSearch() {
  const [search, setSearch] = useQueryState(
    'search',
    parseAsString.withDefault(''),
  )
  return { search, setSearch: (value: string) => setSearch(value || null) }
}
