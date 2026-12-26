'use client'

import type { ReservationForm } from '@/schemas/form-definition.schema'
import { Button } from '@/components/ui/button'
import { useFormSearch } from '@/hooks/use-form-search'
import { matchesWords } from '@/utils/search'
import { CategoryCard } from './category-card'
import { EmptyState } from '@/components/ui/empty-state'

interface FormGalleryProps {
  forms: ReservationForm[]
}

export function FormGallery({ forms }: FormGalleryProps) {
  const { search, setSearch } = useFormSearch()
  const matches = forms.filter(({ name, description }) =>
    matchesWords([name, description], search),
  )

  if (search && matches.length === 0) {
    return (
      <EmptyState
        title="Nada encontrado"
        description={`Nenhum tipo de reserva corresponde a “${search}”.`}
      >
        <Button variant="outline" onClick={() => setSearch('')}>
          Limpar busca
        </Button>
      </EmptyState>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {matches.map((form) => (
        <CategoryCard key={form.id} form={form} />
      ))}
    </div>
  )
}
