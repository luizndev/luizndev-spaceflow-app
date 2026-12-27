import { partial } from '../../support/partial'
import type { Reservation } from '@/types/reservation.types'
import {
  filterReservations,
  getFilterOptions,
  type ReservationFilterValues,
} from '@/modules/reservations/reservation-search'

const reservations = partial<Reservation[]>([
  {
    token: 'IT-abc123',
    room: 'Laboratório de Informática 1',
    form: { id: 'laboratorio', name: 'Laboratório' },
    answers: [],
    status: 'Confirmado',
    date: '2026-03-10',
  },
  {
    token: 'EQP-xyz789',
    room: 'Sala 12',
    form: { id: 'equipamento', name: 'Equipamento' },
    requester: { name: 'Ana Souza', email: 'ana@empresa.com.br' },
    status: 'Negado',
    date: '2026-04-01',
    answers: [{ id: 'equipamento', label: 'Equipamento', value: 'Notebook' }],
  },
])
const filter = (filters: Partial<ReservationFilterValues>) =>
  filterReservations(reservations, filters).map(({ token }) => token)

it.each([
  ['', ['IT-abc123', 'EQP-xyz789']],
  ['informatica', ['IT-abc123']],
  ['  SALA   notebook ', ['EQP-xyz789']],
  ['xyz', ['EQP-xyz789']],
  ['10/03/2026', ['IT-abc123']],
  ['sala confirmado', []],
  ['ana souza', ['EQP-xyz789']],
])('pesquisa por "%s"', (search, tokens) => {
  expect(filter({ search })).toEqual(tokens)
})

it.each([
  [{ from: '2026-03-11' }, ['EQP-xyz789']],
  [{ to: '2026-03-10' }, ['IT-abc123']],
  [{ from: '2026-03-10', to: '2026-04-01' }, ['IT-abc123', 'EQP-xyz789']],
  [{ room: 'Sala 12' }, ['EQP-xyz789']],
  [{ type: 'laboratorio' }, ['IT-abc123']],
  [{ status: 'NEGADO' }, ['EQP-xyz789']],
  [{ status: 'NEGADO', type: 'laboratorio' }, []],
  [{ type: 'inventado-no-endereco' }, []],
])('filtra por %o', (filters, tokens) => {
  expect(filter(filters)).toEqual(tokens)
})

it('só oferece opções que existem nas solicitações', () => {
  const options = getFilterOptions(reservations)
  expect(options.types.map(({ label }) => label)).toEqual([
    'Equipamento',
    'Laboratório',
  ])
  expect(options.status.map(({ value }) => value)).toEqual([
    'CONFIRMADO',
    'NEGADO',
  ])
  expect(options).toMatchObject({
    firstDate: '2026-03-10',
    lastDate: '2026-04-01',
  })
})
