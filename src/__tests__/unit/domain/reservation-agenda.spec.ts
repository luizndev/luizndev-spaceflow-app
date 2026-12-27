import { partial } from '../../support/partial'
import type { Answer, Reservation } from '@/types/reservation.types'
import {
  getAgendaItem,
  groupByDay,
} from '@/modules/reservations/reservation-agenda'
import { formatWeekdayAndDate } from '@/utils/format'

it('junta as reservas do mesmo dia, mantendo a ordem', () => {
  const days = groupByDay(
    partial<Reservation[]>([
      { token: 'a', date: '2026-03-12' },
      { token: 'b', date: '2026-03-12' },
      { token: 'c', date: '2026-03-13' },
    ]),
  )
  expect(
    days.map(({ date, reservations }) => [date, reservations.length]),
  ).toEqual([
    ['2026-03-12', 2],
    ['2026-03-13', 1],
  ])
  expect(formatWeekdayAndDate('2026-03-13')).toBe('Sex, 13 mar')
})

it('usa a resposta marcada como título e leva o ambiente para os detalhes', () => {
  const answers: Answer[] = [
    { id: 'shift', label: 'Turno', value: 'Noturno', role: 'periodo' },
    { id: 'tema', label: 'Tema', value: 'Ossos', role: 'titulo' },
    { id: 'alunos', label: 'Alunos', value: '18', role: 'detalhe' },
  ]
  expect(
    getAgendaItem(
      partial<Reservation>({
        form: { name: 'Multidisciplinar' },
        token: 'LABS-1',
        room: 'Anatomia I',
        answers,
      }),
    ),
  ).toEqual({
    period: 'Noturno',
    title: 'Ossos',
    details: ['Multidisciplinar', 'Anatomia I', '18 alunos', 'LABS-1'],
  })
})

it('sem título nem turno, mostra o ambiente e o dia todo', () => {
  expect(
    getAgendaItem(
      partial<Reservation>({
        form: { name: 'Laboratório' },
        token: 'IT-1',
        room: 'Laboratório 1',
        answers: [],
      }),
    ),
  ).toEqual({
    period: 'Dia todo',
    title: 'Laboratório 1',
    details: ['Laboratório', 'IT-1'],
  })
})
