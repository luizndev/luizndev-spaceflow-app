import { CAMPUS_TIME_ZONE } from '@/constants/campus.constants'
const SATURDAY = 6
const SUNDAY = 0

const FIXED_HOLIDAYS = [
  '01-01',
  '04-21',
  '05-01',
  '09-07',
  '10-12',
  '11-02',
  '11-15',
  '11-20',
  '12-25',
]

const toUtcDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`)

export function toIsoDate(localDate: Date) {
  const month = String(localDate.getMonth() + 1).padStart(2, '0')
  const day = String(localDate.getDate()).padStart(2, '0')
  return `${localDate.getFullYear()}-${month}-${day}`
}

export function getToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CAMPUS_TIME_ZONE,
  }).format(now)
}

export function addDays(isoDate: string, days: number) {
  const date = toUtcDate(isoDate)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function getWeekday(isoDate: string) {
  return toUtcDate(isoDate).getUTCDay()
}

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = toUtcDate(value)
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}

export interface DateRules {
  today: string
  minimumDays: number
}

export function getDateError(
  date: string | undefined,
  { today, minimumDays }: DateRules,
) {
  if (!date) return 'Selecione a data da reserva'
  if (!isValidIsoDate(date)) return 'Data inválida'
  if (date < addDays(today, minimumDays)) {
    return `A reserva precisa de pelo menos ${minimumDays} dias de antecedência`
  }
  if ([SATURDAY, SUNDAY].includes(getWeekday(date)))
    return 'Não há reservas em fins de semana'
  if (FIXED_HOLIDAYS.includes(date.slice(5)))
    return 'Não há reservas em feriados'
  return null
}

export function isBookableDate(date: string, rules: DateRules) {
  return getDateError(date, rules) === null
}
