export interface CalendarProblem {
  token: string
  room: string
  date: string
  status: 'PENDENTE' | 'FALHOU'
  error: string
  updatedAt: Date
}
