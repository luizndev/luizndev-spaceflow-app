import type { Person } from '@/domain/auth/user.types'
import type { Answer } from '@/domain/reservations/reservation.types'
import {
  type ReservationStatus,
  STATUS_LABELS,
} from '@/domain/reservations/reservation-status.constants'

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
  codigo: token,
  status: STATUS_LABELS[status],
  ...(previousStatus && { statusAnterior: STATUS_LABELS[previousStatus] }),
  formulario: { id: formId, nome: form.nome },
  espaco: ambiente,
  data,
  solicitante: { id: user.id, nome: user.name, email: user.email },
  respostas: respostas.map(({ id, rotulo, valor }) => ({
    campo: id,
    pergunta: rotulo,
    resposta: valor,
  })),
})
