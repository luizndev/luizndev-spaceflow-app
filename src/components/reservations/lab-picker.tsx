'use client'

import { GalleryHorizontal, List, type LucideIcon } from 'lucide-react'
import { type ComponentType, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LabCarousel, type LabViewProps } from './lab-carousel'
import { LabSelect } from './lab-select'

interface LabView {
  label: string
  Icon: LucideIcon
  View: ComponentType<LabViewProps>
}

const CAROUSEL: LabView = {
  label: 'Carrossel',
  Icon: GalleryHorizontal,
  View: LabCarousel,
}
const VIEWS: LabView[] = [
  CAROUSEL,
  { label: 'Lista', Icon: List, View: LabSelect },
]

interface LabPickerProps {
  id: string
  label: string
  error?: string
  groups: {
    label: string
    options: { value: string; label: string; image: string }[]
  }[]
  value: string
  onChange: (value: string) => void
  busyLabs?: string[]
  blocksBusy?: boolean
}

export function LabPicker({
  id,
  label,
  error,
  groups,
  value,
  onChange,
  busyLabs = [],
  blocksBusy = false,
}: LabPickerProps) {
  const [active, setActive] = useState(CAROUSEL)
  const labs = groups.flatMap((group) =>
    group.options.map((option) => {
      const isBusy = busyLabs.includes(option.value)
      return {
        value: option.value,
        label: option.label,
        image: option.image,
        group: group.label,
        isDisabled: isBusy && blocksBusy,
        busyText: isBusy
          ? blocksBusy
            ? 'Já reservado'
            : 'Tem pedido neste dia'
          : null,
      }
    }),
  )

  const selected = labs.find((lab) => lab.value === value)

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend
        className={cn(
          'float-left text-sm font-medium',
          error && 'text-red-500',
        )}
      >
        {label}
      </legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {selected ? `Selecionado: ${selected.label}` : 'Nenhum selecionado'}
        </p>
        <div className="flex rounded-[16px] bg-secondary p-[3px]">
          {VIEWS.map((view) => (
            <Button
              key={view.label}
              type="button"
              size="sm"
              variant="ghost"
              aria-pressed={view === active}
              onClick={() => setActive(view)}
              className="rounded-[13px] text-secondary-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
            >
              <view.Icon /> {view.label}
            </Button>
          ))}
        </div>
      </div>
      <active.View
        id={id}
        label={label}
        labs={labs}
        value={value}
        onChange={onChange}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </fieldset>
  )
}
