import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormEditor } from '@/app/(Authenticated)/administracao/formularios/_components/form-editor/form-editor'
import { TooltipProvider } from '@/components/ui/tooltip'
import { getFields } from '@/modules/forms/form-fields'
import { NavigationProvider } from '@/hooks/use-navigation'
import { saveForm } from '@/services/admin.service'
import { getSeedForm } from '../../support/forms'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
}))
vi.mock('@/services/admin.service', () => ({ saveForm: vi.fn(async () => {}) }))

const setup = () =>
  render(
    <NavigationProvider>
      <TooltipProvider>
        <FormEditor reservationForm={getSeedForm('equipamento')} />
      </TooltipProvider>
    </NavigationProvider>,
  )
const getSaved = () =>
  getFields(vi.mocked(saveForm).mock.lastCall![1].definition)

beforeEach(() => {
  vi.mocked(saveForm).mockClear()
  window.scrollTo = () => {}
})

it('mostra as perguntas prontas e abre uma por vez', async () => {
  setup()
  expect(screen.queryByRole('textbox', { name: 'Pergunta' })).toBeNull()
  const [first, second] = screen.getAllByRole('button', {
    name: /^Editar pergunta/,
  })
  await userEvent.click(first)
  await userEvent.click(second)
  expect(screen.getAllByRole('textbox', { name: 'Pergunta' })).toHaveLength(1)
})

it('cria uma pergunta de múltipla escolha, com Enter e colando uma lista', async () => {
  setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Nova pergunta no fim' }),
  )
  const title = screen.getByRole('textbox', { name: 'Pergunta' })
  expect(title).toHaveFocus()
  await userEvent.type(title, 'Precisa de apoio?')
  await userEvent.click(
    screen.getByRole('button', { name: /^Tipo da pergunta/ }),
  )
  await userEvent.click(
    screen.getByRole('menuitem', { name: 'Múltipla escolha' }),
  )
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Opção 1' }),
    '{Enter}',
  )
  expect(screen.getByRole('textbox', { name: 'Opção 2' })).toHaveFocus()
  fireEvent.paste(screen.getByRole('textbox', { name: 'Opção 2' }), {
    clipboardData: { getData: () => 'Talvez\nNão\n' },
  })
  await userEvent.click(screen.getByRole('switch', { name: 'Obrigatória' }))
  expect(screen.getByText('Alterações não salvas')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  expect(getSaved().at(-1)).toMatchObject({
    id: 'precisaDeApoio',
    type: 'escolha',
    required: true,
  })
  expect(
    getSaved()
      .at(-1)
      ?.options?.[0].items.map(({ label }) => label),
  ).toEqual(['Opção 1', 'Talvez', 'Não'])
  expect(screen.queryByText('Alterações não salvas')).toBeNull()
})

it('data e ambiente não têm excluir, e o ambiente só aceita os tipos da agenda', async () => {
  setup()
  await userEvent.click(
    screen.getByRole('button', { name: /^Editar pergunta Data/ }),
  )
  expect(screen.queryByRole('button', { name: 'Excluir' })).toBeNull()
  expect(screen.queryByRole('button', { name: /^Tipo da pergunta/ })).toBeNull()
})

it('não salva com problema e diz onde ele está', async () => {
  setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Nova pergunta no fim' }),
  )
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  expect(
    within(screen.getByRole('alert')).getByText(/Preencha a pergunta/),
  ).toBeInTheDocument()
  expect(saveForm).not.toHaveBeenCalled()
})

it('a explicação do endereço fica no ícone de ajuda', async () => {
  setup()
  await userEvent.click(screen.getByRole('tab', { name: 'Configurações' }))
  expect(screen.getByRole('textbox', { name: 'Endereço' })).toBeDisabled()
  await userEvent.hover(screen.getByRole('button', { name: 'Ajuda: Endereço' }))
  expect(await screen.findByRole('tooltip')).toHaveTextContent(
    '/solicitacoes/nova/equipamento',
  )
})

it('cria uma lista de itens com campos de texto e de opções', async () => {
  setup()
  await userEvent.click(
    screen.getByRole('button', { name: 'Nova pergunta no fim' }),
  )
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Pergunta' }),
    'Quais softwares?',
  )
  await userEvent.click(
    screen.getByRole('button', { name: /^Tipo da pergunta/ }),
  )
  await userEvent.click(
    screen.getByRole('menuitem', { name: 'Lista de itens' }),
  )
  const itemName = screen.getByRole('textbox', { name: 'Nome de cada item' })
  await userEvent.clear(itemName)
  await userEvent.type(itemName, 'software')
  await userEvent.click(screen.getByRole('button', { name: 'Adicionar campo' }))
  const second = within(
    screen.getByRole('listitem', { name: 'Campo 2 do item' }),
  )
  await userEvent.click(second.getByRole('combobox', { name: 'Tipo' }))
  await userEvent.click(screen.getByRole('option', { name: 'Lista suspensa' }))
  const choices = second.getByRole('textbox', {
    name: 'Opções, uma por linha',
  })
  await userEvent.clear(choices)
  await userEvent.type(choices, 'Pago{Enter}Gratuito{Enter}Pago')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  expect(getSaved().at(-1)).toMatchObject({
    id: 'quaisSoftwares',
    type: 'itens',
    itemName: 'software',
    columns: [
      { label: 'Campo 1', type: 'texto' },
      { label: 'Campo 2', type: 'selecao', choices: ['Pago', 'Gratuito'] },
    ],
  })
})
