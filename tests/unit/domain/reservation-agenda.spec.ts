import { partial } from '../../support/partial'
import type {
  Answer,
  Reservation,
} from '@/domain/reservations/reservation.types'
import {
  getAgendaItem,
  groupByDay,
} from '@/domain/reservations/reservation-agenda'
import { formatWeekdayAndDate } from '@/lib/format'

it('junta as reservas do mesmo dia, mantendo a ordem', () => {
  const days = groupByDay(
    partial<Reservation[]>([
      { token: 'a', data: '2026-03-12' },
      { token: 'b', data: '2026-03-12' },
      { token: 'c', data: '2026-03-13' },
    ]),
  )
  expect(
    days.map(({ data, reservations }) => [data, reservations.length]),
  ).toEqual([
    ['2026-03-12', 2],
    ['2026-03-13', 1],
  ])
  expect(formatWeekdayAndDate('2026-03-13')).toBe('Sex, 13 mar')
})

it('usa a resposta marcada como título e leva o ambiente para os detalhes', () => {
  const respostas: Answer[] = [
    { id: 'turno', rotulo: 'Turno', valor: 'Noturno', papel: 'periodo' },
    { id: 'tema', rotulo: 'Tema', valor: 'Ossos', papel: 'titulo' },
    { id: 'alunos', rotulo: 'Alunos', valor: '18', papel: 'detalhe' },
  ]
  expect(
    getAgendaItem(
      partial<Reservation>({
        form: { nome: 'Multidisciplinar' },
        token: 'LABS-1',
        ambiente: 'Anatomia I',
        respostas,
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
        form: { nome: 'Laboratório' },
        token: 'IT-1',
        ambiente: 'Laboratório 1',
        respostas: [],
      }),
    ),
  ).toEqual({
    period: 'Dia todo',
    title: 'Laboratório 1',
    details: ['Laboratório', 'IT-1'],
  })
})
