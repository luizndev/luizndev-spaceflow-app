import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReservationDetails } from '@/components/reservations/reservation-details'
import { STATUS_LABELS } from '@/constants/reservation-status.constants'
import { NavigationProvider } from '@/hooks/use-navigation'
import type { Reservation } from '@/types/reservation.types'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/',
}))

const reservation: Reservation = {
  token: 'MD-6',
  status: STATUS_LABELS.CONFIRMADO,
  date: '2026-12-26',
  room: 'Anatomia I',
  photo: 'anatomia',
  requestedAt: '2026-12-20',
  hasFile: true,
  form: { id: 'multidisciplinar', name: 'Multidisciplinar', color: 'azul' },
  requester: { name: 'Ana Maria Souza', email: 'ana@exemplo.com' },
  answers: [
    {
      id: 'shift',
      label: 'Turno',
      value: 'Matutino (07:00 às 12:00)',
      role: 'periodo',
      shift: {
        id: 'matutino',
        name: 'Matutino',
        startsAt: '07:00',
        endsAt: '12:00',
      },
    },
    { id: 'curso', label: 'Curso', value: 'Fisioterapia' },
  ],
}

async function open(canReview: boolean, changes: Partial<Reservation> = {}) {
  render(
    <NavigationProvider>
      <ReservationDetails
        reservation={{ ...reservation, ...changes }}
        canReview={canReview}
      />
    </NavigationProvider>,
  )
  await userEvent.click(
    screen.getByRole('button', { name: 'Ver o pedido MD-6' }),
  )
  return within(screen.getByRole('dialog', { name: 'Anatomia I' }))
}

it('mostra a foto do espaço, quem pediu, o turno e as respostas', async () => {
  const dialog = await open(true)
  expect(document.querySelector('[role="dialog"] img')).toHaveAttribute(
    'src',
    expect.stringContaining('anatomia.jpg'),
  )
  for (const text of [
    'MD-6',
    'Multidisciplinar',
    'AS',
    'Ana Maria Souza',
    'ana@exemplo.com',
    'Sáb, 26 dez',
    '26/12/2026',
    'Matutino',
    '07:00 às 12:00',
    'Fisioterapia',
    'Pedido em 20/12/2026',
  ])
    expect(dialog.getByText(text)).toBeInTheDocument()
  expect(dialog.getAllByText('Turno')).toHaveLength(1)
  expect(dialog.getByRole('button', { name: 'Negar' })).toBeEnabled()
  expect(
    dialog.getByRole('button', { name: 'Baixar o anexo' }),
  ).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Fechar' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('para quem pediu, não mostra o solicitante nem as decisões', async () => {
  const dialog = await open(false, { requester: undefined, hasFile: false })
  expect(dialog.queryByText('Ana Maria Souza')).toBeNull()
  expect(dialog.queryByRole('button', { name: 'Negar' })).toBeNull()
  expect(dialog.getByRole('button', { name: 'Baixar PDF' })).toBeEnabled()
})
