import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmailEditor } from '@/app/(Authenticated)/administracao/emails/_components/email-editor/email-editor'
import { TooltipProvider } from '@/components/ui/tooltip'
import type { EmailTrigger } from '@/constants/email-triggers.constants'
import { NavigationProvider } from '@/hooks/use-navigation'
import { createStarterTemplate } from '@/modules/emails/starter-templates'
import {
  previewEmailTemplate,
  saveEmailTemplate,
  sendTestEmail,
} from '@/services/email.service'
import { seedForms } from '../../support/forms'

const { push } = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
}))
vi.mock('@/services/email.service', () => ({
  saveEmailTemplate: vi.fn(async () => ({ id: 'novo-id' })),
  exportEmailHtml: vi.fn(async () => ({ html: '<p>{{firstName}}</p>' })),
  previewEmailTemplate: vi.fn(async () => ({
    subject: 'Assunto pronto',
    html: '<p>Oi</p>',
  })),
  sendTestEmail: vi.fn(async () => ({ to: 'a@b.c', isDelivered: true })),
}))

function setup(
  trigger: EmailTrigger = 'reservation.created',
  id: string | null = 'email-1',
) {
  render(
    <NavigationProvider>
      <TooltipProvider>
        <EmailEditor
          id={id}
          template={createStarterTemplate(trigger)}
          forms={seedForms()}
        />
      </TooltipProvider>
    </NavigationProvider>,
  )
}
const click = (name: string | RegExp) =>
  userEvent.click(screen.getByRole('button', { name }))
const getBlocks = () => screen.getAllByRole('group', { name: /^Bloco \d+/ })
const save = async () => {
  await click('Salvar')
  return vi.mocked(saveEmailTemplate).mock.lastCall![1]
}

beforeEach(() => {
  vi.clearAllMocks()
  window.scrollTo = () => {}
})

it('adiciona, muda, duplica, move e exclui blocos, com desfazer', async () => {
  setup()
  const initial = getBlocks().length
  await click('Adicionar Botão')
  expect(getBlocks()).toHaveLength(initial + 1)
  const label = screen.getByRole('textbox', { name: 'Texto' })
  await userEvent.clear(label)
  await userEvent.type(label, 'Quero ir')
  expect(getBlocks().at(-1)).toHaveTextContent('Quero ir')

  await click('Duplicar bloco')
  expect(getBlocks()).toHaveLength(initial + 2)
  await click('Subir bloco')
  await click('Excluir bloco')
  await click('Desfazer')
  expect(getBlocks()).toHaveLength(initial + 2)
  await click('Refazer')

  const { design } = await save()
  expect(design.blocks).toHaveLength(initial + 1)
  expect(design.blocks.at(-1)).toMatchObject({
    type: 'button',
    label: 'Quero ir',
  })
})

it('escolhe um texto e formata com a barra', async () => {
  setup()
  await userEvent.click(getBlocks()[3])
  expect(
    await screen.findByRole('textbox', { name: 'Texto do bloco' }),
  ).toBeInTheDocument()
  await click('Lista')
  await click('Alinhar no centro')
  await click('Inserir dado')
  await userEvent.click(screen.getByRole('button', { name: 'Cargo' }))
  const { design } = await save()
  const content = JSON.stringify(design.blocks[3])
  expect(content).toContain('bulletList')
  expect(content).toContain('"textAlign":"center"')
  expect(content).toContain('"key":"jobTitle"')
})

it('os dados mudam com o gatilho e com o formulário escolhido', async () => {
  setup('user.login')
  const data = () => screen.getByRole('region', { name: 'Dados deste gatilho' })
  expect(within(data()).queryByText('Código da reserva')).toBeNull()
  expect(screen.queryByLabelText('Só nestes formulários')).toBeNull()
  expect(
    screen.queryByRole('button', { name: 'Adicionar Respostas do pedido' }),
  ).toBeNull()

  await userEvent.click(screen.getByRole('combobox', { name: 'Quando enviar' }))
  await userEvent.click(
    screen.getByRole('option', { name: 'Reserva confirmada' }),
  )
  expect(within(data()).getByText('Código da reserva')).toBeInTheDocument()
  await userEvent.click(screen.getByLabelText('Só nestes formulários'))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Itens' }))
  await userEvent.keyboard('{Escape}')
  expect(within(data()).getByText('Respostas: Itens')).toBeInTheDocument()
})

it('não salva com dado de outro gatilho e diz onde está', async () => {
  setup('user.login')
  const subject = screen.getByRole('textbox', { name: 'Assunto' })
  await userEvent.type(subject, ' {{{{code}}')
  await click('Salvar')
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Assunto: o dado {{code}} não existe em "Novo login"',
  )
  expect(saveEmailTemplate).not.toHaveBeenCalled()
})

it('insere um dado no assunto, na posição do cursor', async () => {
  setup()
  const subject = screen.getByRole<HTMLInputElement>('textbox', {
    name: 'Assunto',
  })
  await userEvent.clear(subject)
  await userEvent.type(subject, 'Oi, !')
  subject.setSelectionRange(4, 4)
  await click('Inserir dado em Assunto')
  await userEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: 'Primeiro nome',
    }),
  )
  expect(subject).toHaveValue('Oi, {{firstName}}!')
})

it('mostra a prévia, envia o teste e abre o template criado', async () => {
  setup('reservation.created', null)
  await click('Visualizar')
  expect(await screen.findByTitle('Prévia do e-mail')).toHaveAttribute(
    'sandbox',
    'allow-same-origin',
  )
  await userEvent.keyboard('{Escape}')
  await click('Enviar teste')
  expect(previewEmailTemplate).toHaveBeenCalledOnce()
  expect(sendTestEmail).toHaveBeenCalledOnce()
  await click('Salvar')
  expect(saveEmailTemplate).toHaveBeenCalledWith(null, expect.anything())
  expect(push).toHaveBeenCalledWith('/administracao/emails/novo-id')
})

it('edita o HTML, insere dado e volta para os blocos, com desfazer', async () => {
  setup()
  await click('HTML')
  const code = await screen.findByRole('textbox', { name: 'HTML do e-mail' })
  expect(code).toHaveTextContent('<p>{{firstName}}</p>')
  expect(screen.queryByRole('button', { name: 'Adicionar Botão' })).toBeNull()
  expect(screen.getByTitle('Resultado do HTML')).toHaveAttribute(
    'srcdoc',
    expect.stringContaining('<p>Ana</p>'),
  )
  await click('Inserir dado')
  await userEvent.click(
    screen.getByRole('button', { name: 'Tabela com as respostas' }),
  )
  expect((await save()).html).toBe('{{answersTable}}<p>{{firstName}}</p>')

  await click('Blocos')
  await click('Voltar para os blocos')
  expect(getBlocks().length).toBeGreaterThan(0)
  expect((await save()).html).toBeNull()
  await click('Desfazer')
  expect(
    await screen.findByRole('textbox', { name: 'HTML do e-mail' }),
  ).toHaveTextContent('{{answersTable}}')
})
