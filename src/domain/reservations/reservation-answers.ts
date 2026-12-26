import type { FieldRole } from '@/domain/forms/form-options.constants'
import type { Answer } from './reservation.types'

interface Answered {
  respostas: Answer[]
}

export const getAnswerByRole = ({ respostas }: Answered, role: FieldRole) =>
  respostas.find(({ papel }) => papel === role)?.valor

export function getDetails({ respostas }: Answered) {
  return respostas
    .filter(({ papel }) => papel === 'detalhe')
    .map(({ rotulo, valor }) =>
      /^\d+$/.test(valor) ? `${valor} ${rotulo.toLowerCase()}` : valor,
    )
}
