import { partial } from '../../support/partial'
import { shiftAnswer } from '../../support/shifts'
import type { FieldRole } from '@/constants/form-options.constants'
import type {
  Answer,
  ManagedForm,
  Reservation,
} from '@/types/reservation.types'
import {
  buildDayRows,
  getDayBounds,
  getMinutesNow,
  getMoment,
  getTimeRange,
  getUsage,
} from '@/modules/reservations/day-schedule'

const answer = (papel: FieldRole, valor: string): Answer => ({
  id: papel,
  rotulo: papel,
  valor,
  papel,
})
const reservation = (
  token: string,
  respostas: Answer[] = [],
  changes: object = {},
) =>
  partial<Reservation>({
    token,
    ambiente: 'Sala 1',
    data: '2026-03-10',
    status: 'Confirmado',
    form: { id: 'salas' },
    respostas,
    ...changes,
  })
const FORMS = partial<ManagedForm[]>([
  { id: 'salas', ativo: true, espacos: 3 },
  { id: 'itens', ativo: true, espacos: 0 },
  { id: 'antigo', ativo: false, espacos: 1 },
])

it('tira o horário das perguntas de hora, senão do turno, senão é o dia todo', () => {
  expect(
    getTimeRange(
      reservation('A', [answer('inicio', '08:00'), answer('fim', '09:30')]),
    ),
  ).toEqual({
    start: 480,
    end: 570,
    label: '08:00–09:30',
  })
  expect(getTimeRange(reservation('A', [shiftAnswer('vespertino')]))).toEqual({
    start: 780,
    end: 1020,
    label: 'Vespertino',
  })
  expect(
    getTimeRange(reservation('A', [answer('periodo', 'Integral')])),
  ).toEqual({
    start: 420,
    end: 1350,
    label: 'Integral',
  })
  expect(getTimeRange(reservation('A')).label).toBe('Dia todo')
})

it('usa o relógio do campus', () => {
  expect(getMinutesNow(new Date('2026-03-10T03:05:00Z'))).toBe(5)
})

it.each([
  ['2026-03-10', 479, 'DEPOIS'],
  ['2026-03-10', 480, 'AGORA'],
  ['2026-03-10', 570, 'ENCERRADA'],
  ['2026-03-09', 1000, 'DEPOIS'],
  ['2026-03-11', 0, 'ENCERRADA'],
])('em %s, minuto %i: %s', (today, minutes, moment) => {
  expect(
    getMoment(reservation('A'), { start: 480, end: 570 }, { today, minutes }),
  ).toBe(moment)
})

it('põe em linhas diferentes só o que se sobrepõe', () => {
  const items = [
    reservation('DIA'),
    reservation('N', [shiftAnswer('noturno')]),
    reservation('M', [shiftAnswer('matutino')]),
  ]
  const [rooms, equipment, ...others] = buildDayRows(items, FORMS)
  expect(rooms.laneCount).toBe(2)
  expect(
    rooms.items.map(({ reservation: { token }, lane }) => [token, lane]),
  ).toEqual([
    ['M', 0],
    ['DIA', 1],
    ['N', 0],
  ])
  expect(equipment.items).toEqual([])
  expect(others).toEqual([])
})

it('só conta como em uso o que está confirmado e acontecendo, uma vez por espaço', () => {
  const items = [
    reservation('A', [shiftAnswer('matutino')]),
    reservation('B'),
    reservation('C', [], {
      ambiente: 'Sala 2',
      status: 'Aguardando Confirmação',
    }),
    reservation('D', [], { form: { id: 'itens' } }),
    reservation('E', [shiftAnswer('noturno')], { ambiente: 'Sala 3' }),
  ]
  expect(getUsage(items, FORMS, { today: '2026-03-10', minutes: 600 })).toEqual(
    { running: 3, busySpaces: 1 },
  )
})

it('a régua cresce quando há reserva fora do horário comum', () => {
  const boundsOf = (...respostas: Answer[]) =>
    getDayBounds(buildDayRows([reservation('A', respostas)], FORMS))
  expect(boundsOf(shiftAnswer('matutino'))).toEqual({ start: 420, end: 1350 })
  expect(boundsOf(answer('inicio', '05:30'), answer('fim', '23:15'))).toEqual({
    start: 300,
    end: 1395,
  })
})
