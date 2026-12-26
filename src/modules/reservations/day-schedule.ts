import type {
  CampusClock,
  ManagedForm,
  PlacedReservation,
  Reservation,
  ScheduledReservation,
  TimeRange,
} from '@/types/reservation.types'
import { getAnswerByRole, getShift } from './reservation-answers'
import { CAMPUS_TIME_ZONE } from '@/constants/campus.constants'
import { STATUS_LABELS } from '@/constants/reservation-status.constants'

const DAY_START = 7 * 60
const DAY_END = 22 * 60 + 30
const WHOLE_DAY: TimeRange = {
  start: DAY_START,
  end: DAY_END,
  label: 'Dia todo',
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}
export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export const getMinutesNow = (now = new Date()) =>
  toMinutes(
    new Intl.DateTimeFormat('pt-BR', {
      timeZone: CAMPUS_TIME_ZONE,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(now),
  )

export function getTimeRange(
  reservation: Pick<Reservation, 'respostas'>,
): TimeRange {
  const start = getAnswerByRole(reservation, 'inicio')
  const end = getAnswerByRole(reservation, 'fim')
  if (start && end && start < end)
    return {
      start: toMinutes(start),
      end: toMinutes(end),
      label: `${start}–${end}`,
    }
  const shift = getShift(reservation)
  if (!shift)
    return {
      ...WHOLE_DAY,
      label: getAnswerByRole(reservation, 'periodo') || WHOLE_DAY.label,
    }
  return {
    start: toMinutes(shift.startsAt),
    end: toMinutes(shift.endsAt),
    label: shift.name,
  }
}

export type Moment = 'ENCERRADA' | 'AGORA' | 'DEPOIS'

export function getMoment(
  { data }: Pick<Reservation, 'data'>,
  { start, end }: Pick<TimeRange, 'start' | 'end'>,
  { today, minutes }: CampusClock,
): Moment {
  if (data !== today) return data < today ? 'ENCERRADA' : 'DEPOIS'
  if (minutes >= end) return 'ENCERRADA'
  return minutes >= start ? 'AGORA' : 'DEPOIS'
}

interface Lanes {
  items: PlacedReservation[]
  laneCount: number
}

export interface DayRow extends Lanes {
  form: ManagedForm
}

function assignLanes(items: ScheduledReservation[]): Lanes {
  const laneEnds: number[] = []
  const placed = items.map((item) => {
    const free = laneEnds.findIndex((end) => end <= item.range.start)
    const lane = free === -1 ? laneEnds.length : free
    laneEnds[lane] = item.range.end
    return { ...item, lane }
  })
  return { items: placed, laneCount: laneEnds.length }
}

const byTime = (a: ScheduledReservation, b: ScheduledReservation) =>
  a.range.start - b.range.start || a.range.end - b.range.end

export function buildDayRows(
  reservations: Reservation[],
  forms: ManagedForm[],
): DayRow[] {
  return forms
    .map((form) => {
      const items = reservations
        .filter((item) => item.form.id === form.id)
        .map((reservation) => ({
          reservation,
          range: getTimeRange(reservation),
        }))
      return { form, ...assignLanes(items.sort(byTime)) }
    })
    .filter(({ items, form }) => items.length > 0 || form.ativo)
}

export function getDayBounds(rows: DayRow[]) {
  const ranges = rows.flatMap(({ items }) => items.map(({ range }) => range))
  return {
    start:
      Math.floor(
        Math.min(DAY_START, ...ranges.map(({ start }) => start)) / 60,
      ) * 60,
    end: Math.max(DAY_END, ...ranges.map(({ end }) => end)),
  }
}

export const sortByTime = (
  reservations: Reservation[],
): ScheduledReservation[] =>
  reservations
    .map((reservation) => ({ reservation, range: getTimeRange(reservation) }))
    .sort(byTime)

export function getUsage(
  reservations: Reservation[],
  forms: ManagedForm[],
  clock: CampusClock,
) {
  const withSpaces = new Set(
    forms
      .filter(({ espacos, ativo }) => ativo && espacos > 0)
      .map(({ id }) => id),
  )
  const running = reservations.filter(
    (reservation) =>
      reservation.status === STATUS_LABELS.CONFIRMADO &&
      getMoment(reservation, getTimeRange(reservation), clock) === 'AGORA',
  )
  const busySpaces = new Set(
    running
      .filter(({ form }) => withSpaces.has(form.id))
      .map(({ form, ambiente }) => `${form.id}|${ambiente}`),
  )
  return { running: running.length, busySpaces: busySpaces.size }
}
