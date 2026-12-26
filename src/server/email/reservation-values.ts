import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/constants/reservation-status.constants'
import { toAnswerKey } from '@/modules/emails/email-variables'
import { getTimeRange, toTime } from '@/modules/reservations/day-schedule'
import type { Answer } from '@/types/reservation.types'
import type { Person } from '@/types/user.types'
import { formatData } from '@/utils/format'

interface ReservationDetails {
  token: string
  date: string
  room: string
  answers: Answer[]
  form: { name: string }
  user: Person
  status: ReservationStatus
  previousStatus?: ReservationStatus
  reviewer?: Person
}

export function toReservationEmail({
  token,
  date,
  room,
  answers,
  form,
  user,
  status,
  previousStatus,
  reviewer,
}: ReservationDetails) {
  const range = getTimeRange({ answers })
  return {
    values: {
      ...Object.fromEntries(
        answers.map(({ id, value }) => [toAnswerKey(id), value]),
      ),
      code: token,
      date: formatData(date),
      room,
      shift: range.label,
      start: toTime(range.start),
      end: toTime(range.end),
      form: form.name,
      status: STATUS_LABELS[status],
      previousStatus: previousStatus ? STATUS_LABELS[previousStatus] : '',
      summary: answers
        .map(({ label, value }) => `${label}: ${value}`)
        .join('\n'),
      requester: user.name,
      requesterEmail: user.email,
      reviewer: reviewer?.name ?? '',
    },
    answers: answers.map(({ label, value }) => ({ label, value })),
  }
}
