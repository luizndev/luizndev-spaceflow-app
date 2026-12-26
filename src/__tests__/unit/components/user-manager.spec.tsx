import type { ManagedUser } from '@/types/user.types'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NuqsTestingAdapter } from 'nuqs/adapters/testing'
import { UserManager } from '@/app/(Authenticated)/administracao/usuarios/_components/user-manager'
import { NavigationProvider } from '@/hooks/use-navigation'
import { saveUserAccess } from '@/services/admin.service'
import { partial } from '../../support/partial'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
}))
vi.mock('@/services/admin.service', () => ({ saveUserAccess: vi.fn() }))

const forms = Array.from({ length: 100 }, (_, index) => ({
  id: `f${index}`,
  nome: `Formulário ${index}`,
}))
const user = (change: Partial<ManagedUser>) =>
  partial<ManagedUser>({
    id: String(change.name),
    email: `${change.name}@x.com`,
    role: 'EDITOR',
    formIds: [],
    lastLoginAt: null,
    ...change,
  })
const row = (name: string) =>
  within(screen.getByRole('row', { name: new RegExp(`^${name}`) }))

beforeEach(() => {
  vi.clearAllMocks()
  render(
    <UserManager
      currentUserId="Adm"
      forms={forms}
      users={[
        user({ name: 'Adm', role: 'ADMIN' }),
        user({ name: 'Bia', role: 'PROFESSOR' }),
        user({ name: 'Edu', formIds: ['f0', 'f1', 'f2', 'f3'] }),
        user({ name: 'Gil' }),
      ]}
    />,
    {
      wrapper: ({ children }) => (
        <NuqsTestingAdapter>
          <NavigationProvider>{children}</NavigationProvider>
        </NuqsTestingAdapter>
      ),
    },
  )
})

it('com 100 formulários a tabela continua com cinco colunas', async () => {
  expect(screen.getAllByRole('columnheader')).toHaveLength(5)
  expect(row('Adm').getByText('Todos')).toBeInTheDocument()
  expect(row('Bia').getByText('Só os próprios pedidos')).toBeInTheDocument()
  expect(row('Gil').getByText('Nenhum formulário')).toBeInTheDocument()

  expect(row('Edu').getByText('Formulário 1')).toBeInTheDocument()
  expect(row('Edu').queryByText('Formulário 2')).not.toBeInTheDocument()
  await userEvent.hover(row('Edu').getByText('+2'))
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Formulário 3')
})

it('busca, marca um, marca todos e salva', async () => {
  await userEvent.click(
    screen.getByRole('button', { name: 'Editar o acesso de Gil' }),
  )
  const field = () => screen.getByLabelText('Formulários que pode ver')
  await userEvent.click(field())
  await userEvent.type(
    screen.getByLabelText('Pesquisar formulário'),
    'formulario 42',
  )
  await userEvent.click(screen.getByRole('checkbox', { name: 'Formulário 42' }))
  await userEvent.keyboard('{Escape}')
  expect(field()).toHaveTextContent('Formulário 42')

  await userEvent.click(field())
  const all = screen.getByRole('checkbox', { name: 'Selecionar todos' })
  expect(all).toBePartiallyChecked()
  await userEvent.click(all)
  await userEvent.keyboard('{Escape}')
  expect(field()).toHaveTextContent('Todos (100)')

  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  const [id, access] = vi.mocked(saveUserAccess).mock.calls[0]
  expect(id).toBe('Gil')
  expect(access.formIds).toHaveLength(100)
})
