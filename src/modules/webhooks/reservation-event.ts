import type { Person } from '@/types/user.types'
import type { Answer } from '@/types/reservation.types'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/constants/reservation-status.constants'

interface ReservationChange {
  token: string
  formId: string
  form: { nome: string }
  ambiente: string
  data: string
  status: ReservationStatus
  previousStatus?: ReservationStatus
  user: Person
  respostas: Answer[]
}

export const toReservationEvent = ({
  token,
  formId,
  form,
  ambiente,
  data,
  status,
  previousStatus,
  user,
  respostas,
}: ReservationChange) => ({
  code: token,
  status: STATUS_LABELS[status],
  ...(previousStatus && { previousStatus: STATUS_LABELS[previousStatus] }),
  form: { id: formId, name: form.nome },
  space: ambiente,
  date: data,
  requester: { id: user.id, name: user.name, email: user.email },
  answers: respostas.map(({ id, rotulo, valor }) => ({
    field: id,
    question: rotulo,
    answer: valor,
  })),
})
