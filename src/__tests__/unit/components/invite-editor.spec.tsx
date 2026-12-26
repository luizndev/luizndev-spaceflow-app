import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InviteEditor } from '@/app/(Authenticated)/administracao/convite/_components/invite-editor'
import { InviteProblems } from '@/app/(Authenticated)/administracao/convite/_components/invite-problems'
import { DEFAULT_INVITE } from '@/constants/invite.constants'
import { NavigationProvider } from '@/hooks/use-navigation'
import { resendInvite, saveInvite } from '@/services/admin.service'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
}))
vi.mock('@/services/admin.service', () => ({
  saveInvite: vi.fn(),
  resendInvite: vi.fn(),
}))
beforeEach(() => vi.clearAllMocks())

const renderEditor = () =>
  render(<InviteEditor invite={{ isActive: true, ...DEFAULT_INVITE }} />, {
    wrapper: NavigationProvider,
  })
const preview = () =>
  within(screen.getByRole('region', { name: 'Como fica na agenda' }))
const title = () => screen.getByLabelText<HTMLInputElement>('Título')

it('o clique põe a chave onde está o cursor e a prévia acompanha', async () => {
  renderEditor()
  expect(
    preview().getByText('[SpaceFlow] Laboratório de Informática 1'),
  ).toBeInTheDocument()
  await userEvent.click(title())
  title().setSelectionRange(0, 11)
  await userEvent.click(
    screen.getByRole('button', { name: 'Código do pedido' }),
  )
  expect(title()).toHaveValue('{{codigo}} {{espaco}}')
  expect(title().selectionStart).toBe(10)
  expect(
    preview().getByText('IT-42 Laboratório de Informática 1'),
  ).toBeInTheDocument()
  screen.getByRole('button', { name: 'Turno' }).focus()
  await userEvent.keyboard('{Enter}')
  expect(title()).toHaveValue('{{codigo}}{{turno}} {{espaco}}')
})

it('não salva chave que não existe, e o texto padrão volta com um clique', async () => {
  renderEditor()
  await userEvent.clear(title())
  await userEvent.click(title())
  await userEvent.paste('{{sala}}')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  expect(
    screen.getByText('A chave {{sala}} não existe', {
      selector: 'p.text-red-500',
    }),
  ).toBeInTheDocument()
  expect(saveInvite).not.toHaveBeenCalled()
  await userEvent.click(
    screen.getByRole('button', { name: 'Usar o texto padrão' }),
  )
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  await waitFor(() =>
    expect(saveInvite).toHaveBeenCalledWith({
      isActive: true,
      ...DEFAULT_INVITE,
    }),
  )
})

it('mostra por que o convite não saiu e deixa enviar de novo', async () => {
  render(
    <InviteProblems
      problems={[
        {
          token: 'IT-7',
          ambiente: 'Sala 1',
          data: '2026-03-10',
          status: 'FALHOU',
          error: 'A Microsoft respondeu 500.',
          updatedAt: new Date(),
        },
      ]}
    />,
    { wrapper: NavigationProvider },
  )
  expect(screen.getByText('A Microsoft respondeu 500.')).toBeInTheDocument()
  await userEvent.click(
    screen.getByRole('button', { name: 'Enviar de novo o convite de IT-7' }),
  )
  expect(resendInvite).toHaveBeenCalledWith('IT-7')
})
