import { partial } from '../../support/partial'
import type {
  FormSummary,
  Reservation,
} from '@/domain/reservations/reservation.types'
import { buildStatistics } from '@/domain/reservations/reservation-statistics'

const TODAY = '2026-03-02'
const FORMS = partial<FormSummary[]>([
  { id: 'laboratorio', nome: 'Laboratório', ativo: true },
  { id: 'multidisciplinar', nome: 'Multidisciplinar', ativo: true },
  { id: 'equipamento', nome: 'Equipamento', ativo: false },
  { id: 'antigo', nome: 'Antigo', ativo: false },
])
const at = (data: string, changes: object = {}) =>
  partial<Reservation>({
    data,
    form: { id: 'laboratorio' },
    status: 'Aguardando Confirmação',
    solicitadaEm: '2026-02-10',
    ...changes,
  })

describe('estatísticas das reservas', () => {
  it('separa as próximas das passadas, da mais perto para a mais longe, e conta hoje como passada', () => {
    const dates = ['2026-04-01', '2026-03-01', '2026-03-02', '2026-03-03']
    const result = buildStatistics(
      dates.map((data) => at(data)),
      TODAY,
      FORMS,
    )
    expect(result.past.map((item) => item.data)).toEqual([
      '2026-03-02',
      '2026-03-01',
    ])
    expect(result.upcoming.map((item) => item.data)).toEqual([
      '2026-03-03',
      '2026-04-01',
    ])
    expect(result.agenda.map((item) => item.data)).toEqual([
      '2026-03-02',
      '2026-03-03',
      '2026-04-01',
    ])
    expect(result.history.map((item) => item.data)).toEqual(['2026-03-01'])
  })

  it('não conta reservas negadas como próximas nem concluídas', () => {
    const status = 'Negado'
    const result = buildStatistics(
      [at('2026-03-01', { status }), at('2026-03-10', { status })],
      TODAY,
      FORMS,
    )
    expect(result).toMatchObject({
      total: 2,
      upcoming: [],
      awaiting: 0,
      confirmed: 0,
      completed: 0,
    })
  })

  it('calcula os indicadores', () => {
    const result = buildStatistics(
      [
        at('2026-02-20'),
        at('2026-03-10', { solicitadaEm: '2026-03-01' }),
        at('2026-03-11', { status: 'Confirmado', form: { id: 'equipamento' } }),
      ],
      TODAY,
      FORMS,
    )
    expect(result).toMatchObject({
      total: 3,
      requestedThisMonth: 1,
      awaiting: 1,
      confirmed: 1,
      completed: 1,
    })
    expect(result.byType.map(({ nome, count }) => [nome, count])).toEqual([
      ['Laboratório', 2],
      ['Multidisciplinar', 0],
      ['Equipamento', 1],
    ])
  })
})
