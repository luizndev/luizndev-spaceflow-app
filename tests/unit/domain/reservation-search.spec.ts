import { partial } from '../../support/partial'
import type { Reservation } from '@/domain/reservations/reservation.types'
import {
  filterReservations,
  getFilterOptions,
  type ReservationFilterValues,
} from '@/domain/reservations/reservation-search'

const reservations = partial<Reservation[]>([
  {
    token: 'IT-abc123',
    ambiente: 'Laboratório de Informática 1',
    form: { id: 'laboratorio', nome: 'Laboratório' },
    respostas: [],
    status: 'Confirmado',
    data: '2026-03-10',
  },
  {
    token: 'EQP-xyz789',
    ambiente: 'Sala 12',
    form: { id: 'equipamento', nome: 'Equipamento' },
    professor: { name: 'Ana Souza', email: 'ana@kroton.com.br' },
    status: 'Negado',
    data: '2026-04-01',
    respostas: [
      { id: 'equipamento', rotulo: 'Equipamento', valor: 'Notebook' },
    ],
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
])('pesquisa por "%s"', (busca, tokens) => {
  expect(filter({ busca })).toEqual(tokens)
})

it.each([
  [{ de: '2026-03-11' }, ['EQP-xyz789']],
  [{ ate: '2026-03-10' }, ['IT-abc123']],
  [{ de: '2026-03-10', ate: '2026-04-01' }, ['IT-abc123', 'EQP-xyz789']],
  [{ ambiente: 'Sala 12' }, ['EQP-xyz789']],
  [{ tipo: 'laboratorio' }, ['IT-abc123']],
  [{ status: 'NEGADO' }, ['EQP-xyz789']],
  [{ status: 'NEGADO', tipo: 'laboratorio' }, []],
  [{ tipo: 'inventado-no-endereco' }, []],
])('filtra por %o', (filters, tokens) => {
  expect(filter(filters)).toEqual(tokens)
})

it('só oferece opções que existem nas solicitações', () => {
  const options = getFilterOptions(reservations)
  expect(options.tipos.map(({ label }) => label)).toEqual([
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
