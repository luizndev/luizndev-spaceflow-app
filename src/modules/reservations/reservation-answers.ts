import type { FieldRole } from '@/constants/form-options.constants'
import type { Answer } from '@/types/reservation.types'

interface Answered {
  answers: Answer[]
}

export const getAnswerByRole = ({ answers }: Answered, role: FieldRole) =>
  answers.find(({ role: fieldRole }) => fieldRole === role)?.value

export const getShift = ({ answers }: Answered) =>
  answers.find(({ shift }) => shift)?.shift ?? null

export function getDetails({ answers }: Answered) {
  return answers
    .filter(({ role }) => role === 'detalhe')
    .map(({ label, value }) =>
      /^\d+$/.test(value) ? `${value} ${label.toLowerCase()}` : value,
    )
}
