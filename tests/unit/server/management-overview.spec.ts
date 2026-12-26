import { partial } from '../../support/partial'
import type {
  ReservationRepository,
  SchedulePeriod,
  FormScope,
} from '@/server/ports/reservation.repository.port'
import type { Reservation } from '@/domain/reservations/reservation.types'
import type { UserAccess } from '@/domain/auth/user.types'
import { createGetManagementOverview } from '@/server/use-cases/reservations/get-management-overview.use-case'
import { createFakeForms } from '../../support/fakes'

const editor: UserAccess = { role: 'EDITOR', formIds: ['laboratorio'] }
const createReservations = () => ({
  listSchedule: vi.fn(async (_: FormScope, { from }: SchedulePeriod) => [
    partial<Reservation>({ token: from, data: from }),
  ]),
  countAwaiting: vi.fn(async (_: FormScope) => 2),
})
let reservations: ReturnType<typeof createReservations>
let getOverview: ReturnType<typeof createGetManagementOverview>

beforeEach(() => {
  reservations = createReservations()
  getOverview = createGetManagementOverview({
    reservations: partial<ReservationRepository>(reservations),
    forms: createFakeForms(),
    today: () => '2026-03-10',
  })
})
const scopes = () =>
  [
    ...reservations.listSchedule.mock.calls,
    ...reservations.countAwaiting.mock.calls,
  ].map(([formIds]) => formIds)

it('o editor só recebe os formulários marcados para ele', async () => {
  const overview = await getOverview(editor)
  expect(overview.forms).toEqual([
    expect.objectContaining({ id: 'laboratorio', espacos: expect.any(Number) }),
  ])
  expect(overview.forms[0].espacos).toBeGreaterThan(0)
  expect(new Set(scopes().map(String))).toEqual(new Set(['laboratorio']))
  expect(overview).toMatchObject({
    day: '2026-03-10',
    pending: 2,
    upcomingDays: [{ data: '2026-03-11' }],
  })
})

it('sem formulário nenhum, a busca vai vazia, nunca aberta', async () => {
  await expect(
    getOverview({ role: 'EDITOR', formIds: [] }),
  ).resolves.toMatchObject({ forms: [] })
  expect(
    scopes().every((formIds) => Array.isArray(formIds) && formIds.length === 0),
  ).toBe(true)
})

it('o administrador recebe tudo e escolhe o dia; um dia inválido vira hoje', async () => {
  await expect(
    getOverview({ role: 'ADMIN', formIds: [] }, '2026-04-01'),
  ).resolves.toMatchObject({
    day: '2026-04-01',
    dayItems: [{ token: '2026-04-01' }],
    todayItems: [{ token: '2026-03-10' }],
  })
  expect(scopes().every((formIds) => formIds === null)).toBe(true)
  for (const day of ['2026-02-30', 'x', ['a', 'b'], undefined]) {
    await expect(
      getOverview({ role: 'ADMIN', formIds: [] }, day),
    ).resolves.toMatchObject({ day: '2026-03-10' })
  }
})
