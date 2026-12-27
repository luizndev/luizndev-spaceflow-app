import type { StatusLabel } from '@/constants/reservation-status.constants'
import type { Reservation } from '@/types/reservation.types'
import type { ManagementOverview } from '@/server/use-cases/reservations/get-management-overview.use-case'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { ManagementDashboard } from '@/app/(Authenticated)/_components/management-dashboard'
import { shiftAnswer } from '../../support/shifts'
import { NavigationProvider } from '@/hooks/use-navigation'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
}))

const TODAY = '2026-03-10'
const reservation = (
  token: string,
  shiftId: string,
  status: StatusLabel,
  room: string,
): Reservation => ({
  token,
  room,
  date: TODAY,
  status,
  photo: 'sala',
  hasFile: false,
  requestedAt: '2026-03-01',
  form: { id: 'salas', name: 'Salas', color: 'azul' },
  requester: { name: `Prof ${token}`, email: 'x@empresa.com.br' },
  answers: [shiftAnswer(shiftId)],
})
const items = [
  reservation('LAB-1', 'matutino', 'Confirmado', 'Sala 1'),
  reservation('LAB-2', 'vespertino', 'Aguardando Confirmação', 'Sala 2'),
]
const overview: ManagementOverview = {
  today: TODAY,
  day: TODAY,
  forms: [
    { id: 'salas', name: 'Salas', isActive: true, color: 'azul', spaces: 5 },
  ],
  todayItems: items,
  dayItems: items,
  upcomingDays: [],
  pending: 7,
}
const onUrlUpdate = vi.fn()

beforeEach(() => {
  vi.setSystemTime(new Date(`${TODAY}T09:00:00-03:00`))
  render(<ManagementDashboard overview={overview} minutes={9 * 60} />, {
    wrapper: ({ children }) => (
      <NuqsTestingAdapter onUrlUpdate={onUrlUpdate}>
        <NavigationProvider>{children}</NavigationProvider>
      </NuqsTestingAdapter>
    ),
  })
})
afterEach(() => void vi.useRealTimers())
const selected = () =>
  within(screen.getByRole('region', { name: 'Pedido selecionado' }))

it('mostra os números do dia e começa pelo que está acontecendo', () => {
  expect(screen.getByText('Em andamento agora').nextSibling).toHaveTextContent(
    '1',
  )
  expect(
    screen.getByText('Solicitações pendentes').nextSibling,
  ).toHaveTextContent('7')
  expect(screen.getByText('Espaços em uso').nextSibling).toHaveTextContent(
    '1/5',
  )
  expect(screen.getByTestId('agora')).toBeInTheDocument()
  expect(selected().getByText('Prof LAB-1')).toBeInTheDocument()
  expect(selected().getByText('Acontecendo agora')).toBeInTheDocument()
})

it('escolher um pedido na régua troca os detalhes', async () => {
  await userEvent.click(
    screen.getByRole('button', { name: /^Sala 2, Vespertino/ }),
  )
  expect(selected().getByText('Prof LAB-2')).toBeInTheDocument()
  expect(selected().getByText('Ainda vai acontecer')).toBeInTheDocument()
})

it('anda pelos dias no endereço da página', async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Próximo dia' }))
  await vi.waitFor(() => expect(onUrlUpdate).toHaveBeenCalled())
  expect(onUrlUpdate.mock.calls.at(-1)?.[0].searchParams.get('day')).toBe(
    '2026-03-11',
  )
})
