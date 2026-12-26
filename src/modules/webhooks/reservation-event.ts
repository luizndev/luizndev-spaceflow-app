import type { Person } from '@/types/user.types'
import type { Answer } from '@/types/reservation.types'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/constants/reservation-status.constants'

interface ReservationChange {
  token: string
  formId: string
  form: { name: string }
  room: string
  date: string
  status: ReservationStatus
  previousStatus?: ReservationStatus
  user: Person
  answers: Answer[]
}

export const toReservationEvent = ({
  token,
  formId,
  form,
  room,
  date,
  status,
  previousStatus,
  user,
  answers,
}: ReservationChange) => ({
  code: token,
  status: STATUS_LABELS[status],
  ...(previousStatus && { previousStatus: STATUS_LABELS[previousStatus] }),
  form: { id: formId, name: form.name },
  space: room,
  date: date,
  requester: { id: user.id, name: user.name, email: user.email },
  answers: answers.map(({ id, label, value }) => ({
    field: id,
    question: label,
    answer: value,
  })),
})
