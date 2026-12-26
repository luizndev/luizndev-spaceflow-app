import { parseAsString, useQueryState } from 'nuqs'

export function useFormSearch() {
  const [search, setSearch] = useQueryState(
    'busca',
    parseAsString.withDefault(''),
  )
  return { search, setSearch: (value: string) => setSearch(value || null) }
}
