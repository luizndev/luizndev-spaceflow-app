'use client'

import {
  addDays,
  getToday,
  isBookableDate,
} from '@/modules/reservations/reservation-dates'
import { DateField } from '@/components/forms/date-field'

const BOOKING_WINDOW_IN_DAYS = 365

interface DatePickerProps {
  label: string
  value: string
  onChange: (date: string) => void
  minimumDays: number
  error?: string
}

export function DatePicker({
  label,
  value,
  onChange,
  minimumDays,
  error,
}: DatePickerProps) {
  const today = getToday()

  return (
    <DateField
      id="date"
      label={label}
      placeholder="Selecione a data"
      value={value}
      onChange={onChange}
      error={error}
      min={today}
      max={addDays(today, BOOKING_WINDOW_IN_DAYS)}
      initialMonth={addDays(today, minimumDays)}
      hint={`Datas a partir de ${minimumDays} dias, sem fins de semana e feriados.`}
      isDisabled={(day) => !isBookableDate(day, { today, minimumDays })}
    />
  )
}
