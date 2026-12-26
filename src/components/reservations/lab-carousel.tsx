'use client'

import { Check } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

const ALL = 'Todos'
const MAX_WITHOUT_FILTER = 10

export interface LabOption {
  value: string
  label: string
  image: string
  group: string
  isDisabled: boolean
  busyText: string | null
}

export interface LabViewProps {
  id: string
  label: string
  labs: LabOption[]
  value: string
  onChange: (value: string) => void
}

interface LabCardProps {
  inputName: string
  lab: LabOption
  isSelected: boolean
  onSelect: (value: string) => void
}

function LabCard({ inputName, lab, isSelected, onSelect }: LabCardProps) {
  return (
    <label
      className={cn(
        'relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-card transition-colors',
        'has-focus-visible:border-ring',
        isSelected ? 'border-primary' : 'hover:border-foreground/30',
        lab.isDisabled &&
          'cursor-not-allowed border-border hover:border-border',
      )}
    >
      <input
        type="radio"
        className="sr-only"
        name={inputName}
        value={lab.value}
        checked={isSelected}
        disabled={lab.isDisabled}
        onChange={() => onSelect(lab.value)}
      />
      <span className="relative block aspect-[8/5] bg-muted">
        <Image
          fill
          sizes="280px"
          src={lab.image}
          alt=""
          draggable={false}
          className={cn(
            'object-cover',
            lab.isDisabled && 'opacity-40 grayscale',
          )}
        />
        {lab.busyText && (
          <span className="absolute left-2 top-2 rounded-md bg-background px-2 py-1 text-xs font-medium shadow-xs">
            {lab.busyText}
          </span>
        )}
        {isSelected && !lab.isDisabled && (
          <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
            <Check className="size-3" /> Selecionado
          </span>
        )}
      </span>
      <span
        className={cn('block p-3', lab.isDisabled && 'text-muted-foreground')}
      >
        <span className="block text-sm font-medium">{lab.label}</span>
        <span className="block text-xs text-muted-foreground">{lab.group}</span>
      </span>
    </label>
  )
}

export function LabCarousel({ id, labs, value, onChange }: LabViewProps) {
  const [filter, setFilter] = useState(ALL)
  const groups = [ALL, ...new Set(labs.map((lab) => lab.group))]
  const visibleLabs =
    filter === ALL ? labs : labs.filter((lab) => lab.group === filter)

  return (
    <div className="flex flex-col gap-3">
      {labs.length > MAX_WITHOUT_FILTER && (
        <div className="flex flex-wrap gap-2">
          {groups.map((group) => (
            <Button
              key={group}
              type="button"
              size="sm"
              variant={group === filter ? 'default' : 'outline'}
              aria-pressed={group === filter}
              onClick={() => setFilter(group)}
            >
              {group}
            </Button>
          ))}
        </div>
      )}
      <Carousel
        key={filter}
        opts={{ align: 'start', slidesToScroll: 'auto' }}
        aria-label="Espaços"
      >
        <CarouselContent>
          {visibleLabs.map((lab) => (
            <CarouselItem
              key={lab.value}
              className="basis-4/5 sm:basis-1/2 lg:basis-1/3 2xl:basis-1/4"
            >
              <LabCard
                inputName={id}
                lab={lab}
                isSelected={lab.value === value}
                onSelect={onChange}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-3 flex justify-end gap-2">
          <CarouselPrevious type="button" className="static translate-y-0" />
          <CarouselNext type="button" className="static translate-y-0" />
        </div>
      </Carousel>
    </div>
  )
}
