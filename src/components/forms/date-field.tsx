'use client'

import { CalendarDays } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { toIsoDate } from '@/modules/reservations/reservation-dates'
import { formatData } from '@/utils/format'
import { cn } from '@/utils/cn'
import { Field } from './form-field'

const toLocalDate = (isoDate?: string) =>
  isoDate ? new Date(`${isoDate}T00:00:00`) : undefined

interface DateFieldProps {
  id: string
  label: string
  value: string
  onChange: (date: string) => void
  error?: string
  placeholder?: string
  min?: string
  max?: string
  initialMonth?: string
  isDisabled?: (day: string) => boolean
  hint?: ReactNode
}

export function DateField({
  id,
  label,
  value,
  onChange,
  error,
  placeholder,
  min,
  max,
  initialMonth,
  isDisabled,
  hint,
}: DateFieldProps) {
  const [isOpen, setIsOpen] = useState(false)

  function handleSelect(date?: Date) {
    onChange(date ? toIsoDate(date) : '')
    setIsOpen(false)
  }

  return (
    <Field id={id} label={label} error={error}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            id={id}
            className={cn(
              'w-full justify-between border-input px-3 text-sm font-normal tracking-normal',
              !value && 'text-muted-foreground',
              error && 'border-red-500 text-red-500',
            )}
          >
            {value ? formatData(value) : placeholder}
            <CalendarDays className="text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          collisionPadding={12}
          className="max-h-(--radix-popover-content-available-height) w-auto overflow-y-auto rounded-xl p-0"
        >
          <Calendar
            mode="single"
            startMonth={toLocalDate(min)}
            endMonth={toLocalDate(max)}
            defaultMonth={toLocalDate(value || initialMonth)}
            selected={toLocalDate(value)}
            disabled={isDisabled && ((day) => isDisabled(toIsoDate(day)))}
            onSelect={handleSelect}
            footer={hint}
          />
        </PopoverContent>
      </Popover>
    </Field>
  )
}
