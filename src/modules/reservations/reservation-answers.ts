import type { FieldRole } from '@/constants/form-options.constants'
import type { Answer } from '@/types/reservation.types'

interface Answered {
  respostas: Answer[]
}

export const getAnswerByRole = ({ respostas }: Answered, role: FieldRole) =>
  respostas.find(({ papel }) => papel === role)?.valor

export const getShift = ({ respostas }: Answered) =>
  respostas.find(({ turno }) => turno)?.turno ?? null

export function getDetails({ respostas }: Answered) {
  return respostas
    .filter(({ papel }) => papel === 'detalhe')
    .map(({ rotulo, valor }) =>
      /^\d+$/.test(valor) ? `${valor} ${rotulo.toLowerCase()}` : valor,
    )
}
