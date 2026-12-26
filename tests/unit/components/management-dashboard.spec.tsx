import type { StatusLabel } from '@/domain/reservations/reservation-status.constants'
import type { Reservation } from '@/domain/reservations/reservation.types'
import type { ManagementOverview } from '@/server/use-cases/reservations/get-management-overview.use-case'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { ManagementDashboard } from '@/components/dashboard/management-dashboard'
import { NavigationProvider } from '@/hooks/use-navigation'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
}))

const TODAY = '2026-03-10'
const reservation = (
  token: string,
  periodo: string,
  status: StatusLabel,
  ambiente: string,
): Reservation => ({
  token,
  ambiente,
  data: TODAY,
  status,
  hasFile: false,
  solicitadaEm: '2026-03-01',
  form: { id: 'salas', nome: 'Salas', cor: 'azul' },
  professor: { name: `Prof ${token}`, email: 'x@kroton.com.br' },
  respostas: [
    { id: 'turno', rotulo: 'Turno', valor: periodo, papel: 'periodo' },
  ],
})
const items = [
  reservation('LAB-1', 'Matutino', 'Confirmado', 'Sala 1'),
  reservation('LAB-2', 'Vespertino', 'Aguardando Confirmação', 'Sala 2'),
]
const overview: ManagementOverview = {
  today: TODAY,
  day: TODAY,
  forms: [{ id: 'salas', nome: 'Salas', ativo: true, cor: 'azul', espacos: 5 }],
  todayItems: items,
  dayItems: items,
  upcomingDays: [],
  pending: 7,
}
const onUrlUpdate = vi.fn()

beforeEach(() => {
  render(<ManagementDashboard overview={overview} minutes={9 * 60} />, {
    wrapper: ({ children }) => (
      <NuqsTestingAdapter onUrlUpdate={onUrlUpdate}>
        <NavigationProvider>{children}</NavigationProvider>
      </NuqsTestingAdapter>
    ),
  })
})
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
  expect(onUrlUpdate.mock.calls.at(-1)?.[0].searchParams.get('dia')).toBe(
    '2026-03-11',
  )
})
