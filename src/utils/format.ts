import { CAMPUS_TIME_ZONE } from '@/constants/campus.constants'

function splitIsoDate(isoDate: string) {
  const parts = isoDate.split('-')
  if (parts.length !== 3)
    throw new Error('Formato de data inválido. Use aaaa-mm-dd.')
  return parts as [string, string, string]
}

export function formatData(isoDate: string) {
  const [year, month, day] = splitIsoDate(isoDate)
  return `${day}/${month}/${year}`
}

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

export function formatDayAndMonth(isoDate: string) {
  const [, month, day] = splitIsoDate(isoDate)
  return { day, month: MONTHS[Number(month) - 1] }
}

export function formatWeekdayAndDate(isoDate: string) {
  const { day, month } = formatDayAndMonth(isoDate)
  const weekday = WEEKDAYS[new Date(`${isoDate}T00:00:00Z`).getUTCDay()]
  return `${weekday[0].toUpperCase()}${weekday.slice(1)}, ${day} ${month}`
}

const DATE_TIME = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: CAMPUS_TIME_ZONE,
})

export const formatDateTime = (date: Date) => DATE_TIME.format(date)

export function formatPeriod({
  startsOn,
  endsOn,
}: {
  startsOn: string
  endsOn: string
}) {
  if (startsOn && endsOn)
    return startsOn === endsOn
      ? `Só em ${formatData(startsOn)}`
      : `De ${formatData(startsOn)} a ${formatData(endsOn)}`
  if (endsOn) return `Até ${formatData(endsOn)}`
  return startsOn ? `A partir de ${formatData(startsOn)}` : 'Sem prazo'
}
