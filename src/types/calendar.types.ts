export interface CalendarProblem {
  token: string
  ambiente: string
  data: string
  status: 'PENDENTE' | 'FALHOU'
  error: string
  updatedAt: Date
}
