'use client'

import { ExpandableSearch } from '@/components/ui/expandable-search'
import { useFormSearch } from '@/hooks/use-form-search'

export function FormSearch() {
  const { search, setSearch } = useFormSearch()
  return (
    <ExpandableSearch
      label="Buscar tipo de reserva"
      placeholder="Busque por nome ou descrição"
      value={search}
      onChange={setSearch}
    />
  )
}
