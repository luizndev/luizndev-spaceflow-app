'use client'

import type { Reservation } from '@/types/reservation.types'
import type { ReservationFiltersState } from '@/hooks/use-reservation-filters'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  type FilterName,
  getFilterOptions,
} from '@/modules/reservations/reservation-search'
import { DateField } from '@/components/forms/date-field'
import {
  Field,
  SelectField,
  type SelectOption,
} from '@/components/forms/form-field'

const ALL = 'todos'

interface FilterSelectProps {
  id: string
  label: string
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
}

function FilterSelect({
  id,
  label,
  options,
  value,
  onChange,
}: FilterSelectProps) {
  return (
    <SelectField
      id={id}
      label={label}
      value={value || ALL}
      onChange={(selected) => onChange(selected === ALL ? '' : selected)}
      groups={[
        { label, options: [{ value: ALL, label: 'Todos' }, ...options] },
      ]}
    />
  )
}

interface ReservationFiltersProps extends ReservationFiltersState {
  reservations: Reservation[]
  resultCount: number
}

export function ReservationFilters({
  reservations,
  resultCount,
  filters,
  activeCount,
  setFilter,
  clearFilters,
}: ReservationFiltersProps) {
  const { ambientes, tipos, status, firstDate, lastDate } =
    getFilterOptions(reservations)
  const bind = (name: FilterName) => ({
    id: name,
    value: filters[name],
    onChange: (value: string) => setFilter(name, value),
  })
  const months = { min: firstDate, max: lastDate, placeholder: 'Qualquer data' }

  return (
    <Accordion
      type="single"
      collapsible
      className="rounded-xl border bg-card px-5"
    >
      <AccordionItem value="filtros">
        <AccordionTrigger className="cursor-pointer items-center hover:no-underline">
          <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
            <SlidersHorizontal className="size-4" />
            Filtros
            {activeCount > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                {activeCount} {activeCount === 1 ? 'ativo' : 'ativos'}
              </span>
            )}
            <span
              aria-live="polite"
              className="ml-auto font-normal text-muted-foreground"
            >
              {resultCount} de {reservations.length}
            </span>
          </span>
        </AccordionTrigger>
        <AccordionContent className="-mx-1 grid gap-4 px-1 pb-5 pt-1 sm:grid-cols-2 xl:grid-cols-6">
          <Field
            id="busca"
            label="Pesquisa"
            className="sm:col-span-2 xl:col-span-6"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="busca"
                type="search"
                placeholder="Ambiente, código, data ou qualquer resposta do pedido"
                value={filters.busca}
                onChange={(event) => setFilter('busca', event.target.value)}
                className="pl-9"
              />
            </div>
          </Field>
          <DateField
            {...bind('de')}
            {...months}
            initialMonth={firstDate}
            label="De"
          />
          <DateField
            {...bind('ate')}
            {...months}
            initialMonth={lastDate}
            label="Até"
          />
          <FilterSelect
            {...bind('ambiente')}
            label="Espaço ou local"
            options={ambientes}
          />
          <FilterSelect {...bind('tipo')} label="Tipo" options={tipos} />
          <FilterSelect {...bind('status')} label="Status" options={status} />
          <Button
            type="button"
            variant="secondary"
            className="self-end"
            disabled={activeCount === 0}
            onClick={() => clearFilters()}
          >
            <X /> Limpar filtros
          </Button>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
