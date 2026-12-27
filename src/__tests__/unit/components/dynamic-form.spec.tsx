import type { DatePicker } from '@/app/(Authenticated)/solicitacoes/nova/[type]/_components/date-picker'
import type { ComponentProps } from 'react'
import { partial } from '../../support/partial'
import type { SessionUser } from '@/types/user.types'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { DynamicForm } from '@/app/(Authenticated)/solicitacoes/nova/[type]/_components/dynamic-form'
import { NavigationProvider } from '@/hooks/use-navigation'
import * as reservationService from '@/services/reservation.service'
import { ApiError } from '@/services/http-client'
import { getOpenForm } from '../../support/forms'
import { getShiftSlot } from '../../support/shifts'

const { createReservation, fetchBusyRooms } = vi.mocked(reservationService)
const push = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, prefetch: vi.fn() }),
}))
vi.mock('@/services/reservation.service', () => ({
  createReservation: vi.fn(),
  fetchBusyRooms: vi.fn(),
}))
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))
vi.mock(
  '@/app/(Authenticated)/solicitacoes/nova/[type]/_components/date-picker',
  () => ({
    DatePicker: ({
      value,
      onChange,
      minimumDays,
    }: ComponentProps<typeof DatePicker>) => (
      <input
        aria-label="Data da reserva"
        data-minimum={minimumDays}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    ),
  }),
)

const user = partial<SessionUser>({
  name: 'Ana Souza',
  email: 'ana@empresa.com.br',
})
const next = () =>
  userEvent.click(screen.getByRole('button', { name: 'Próximo' }))
const send = () =>
  userEvent.click(screen.getByRole('button', { name: 'Enviar solicitação' }))
const submit = async () => {
  await next()
  await userEvent.click(screen.getByRole('checkbox'))
  await send()
}
const choose = async (label: string, option: string | RegExp) => {
  await userEvent.click(screen.getByLabelText(label))
  await userEvent.click(await screen.findByRole('option', { name: option }))
}
const lab = (name: string) =>
  screen.getByRole('radio', { name: new RegExp(name) })
const pickDate = async (date: string) => {
  await userEvent.click(screen.getByLabelText('Data da reserva'))
  await userEvent.paste(date)
}

beforeEach(() => {
  vi.clearAllMocks()
  fetchBusyRooms.mockResolvedValue([])
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-03-02T15:00:00Z') })
  render(
    <DynamicForm reservationForm={getOpenForm('laboratorio')} user={user} />,
    { wrapper: NavigationProvider },
  )
})
afterEach(() => vi.useRealTimers())

async function pickSoftware(...names: string[]) {
  await userEvent.click(screen.getByLabelText('Software'))
  for (const name of names)
    await userEvent.click(screen.getByRole('checkbox', { name }))
  await userEvent.keyboard('{Escape}')
}

async function fillForm() {
  await pickDate('2026-03-10')
  await choose('Turno', /Matutino/)
  await userEvent.type(screen.getByLabelText('Modalidade'), 'Presencial')
  await userEvent.type(screen.getByLabelText('Participantes'), '30')
  await userEvent.click(lab('Laboratório de Informática 1'))
  await pickSoftware('Office')
  await choose('Item', 'Nenhum')
}

it('Próximo abre o resumo, que só envia com o termo aceito', async () => {
  await fillForm()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  await next()
  const dialog = within(
    screen.getByRole('dialog', { name: 'Resumo do pedido' }),
  )
  for (const text of [
    'Ana Souza',
    'ana@empresa.com.br',
    '10/03/2026',
    'Laboratório de Informática 1',
    'Office',
  ]) {
    expect(dialog.getByText(text)).toBeInTheDocument()
  }
  expect(dialog.queryByText('Observação')).not.toBeInTheDocument()

  await send()
  expect(createReservation).not.toHaveBeenCalled()
  expect(dialog.getByText(/Aceito o termo/)).toHaveClass('text-red-500')
})

it('marca os campos vazios em vermelho e não abre o resumo', async () => {
  await next()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByText('Modalidade')).toHaveClass('text-red-500')
  expect(screen.getByText('Software', { selector: 'label' })).toHaveClass(
    'text-red-500',
  )
  expect(toast.error).toHaveBeenCalledOnce()
  expect(createReservation).not.toHaveBeenCalled()
})

it('marca cada etapa quando os campos obrigatórios dela ficam certos', async () => {
  const steps = () =>
    screen
      .getAllByRole('heading', { level: 2 })
      .map((title) => title.textContent?.includes('(preenchido)'))
  expect(steps()).toEqual([false, false, false])
  await fillForm()
  expect(steps()).toEqual([true, true, true])
  await pickSoftware('Outros')
  expect(steps()).toEqual([false, false, false])
})

it('só oferece os laboratórios livres no dia e limpa a escolha ao trocar a data', async () => {
  expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  await pickDate('2026-03-10')
  expect(
    screen.getByText('Escolha a data e o turno para ver os espaços livres.'),
  ).toBeInTheDocument()
  await choose('Turno', 'Matutino (07:00 às 12:00)')
  await userEvent.click(lab('Laboratório de Informática 9'))
  expect(
    screen.getByText('Selecionado: Laboratório de Informática 9'),
  ).toBeInTheDocument()
  await userEvent.clear(screen.getByLabelText('Data da reserva'))
  await pickDate('2026-03-11')
  expect(screen.getByText('Nenhum selecionado')).toBeInTheDocument()
  expect(
    screen.queryByRole('radio', { name: /Informática 9/ }),
  ).not.toBeInTheDocument()
})

it('mostra o laboratório já reservado e não deixa escolher, no carrossel e na lista', async () => {
  fetchBusyRooms.mockResolvedValue([
    {
      room: 'Laboratório de Informática 1',
      shift: getShiftSlot('matutino'),
    },
  ])
  await pickDate('2026-03-10')
  await choose('Turno', /Matutino/)
  await waitFor(() =>
    expect(lab('Laboratório de Informática 1')).toBeDisabled(),
  )
  expect(screen.getByText('Já reservado')).toBeInTheDocument()
  expect(lab('Laboratório de Informática 2')).toBeEnabled()

  await userEvent.click(screen.getByRole('button', { name: 'Lista' }))
  await userEvent.click(screen.getByLabelText('Espaço'))
  const options = await screen.findAllByRole('option')
  expect(options[0]).toHaveTextContent('Já reservado')
  expect(options[0]).toHaveAttribute('aria-disabled', 'true')
  await userEvent.click(options[1])
  expect(
    screen.getByText('Selecionado: Laboratório de Informática 2'),
  ).toBeInTheDocument()
})

it('ao escolher Outros pede os dados do software, sobe o prazo e limpa a data próxima demais', async () => {
  await pickDate('2026-03-10')
  await pickSoftware('Outros')
  expect(screen.getByLabelText('Nome do software')).toBeInTheDocument()
  expect(screen.getByLabelText('Data da reserva')).toHaveAttribute(
    'data-minimum',
    '10',
  )
  expect(screen.getByLabelText('Data da reserva')).toHaveValue('')
})

it('envia a reserva, confirma no mesmo dialog, copia o código e ao fechar vai para Solicitações', async () => {
  createReservation.mockResolvedValue({ token: 'IT-abc123' })
  await fillForm()
  await submit()
  expect(
    await screen.findByRole('dialog', { name: 'Recebemos seu pedido!' }),
  ).toBeInTheDocument()
  expect(createReservation).toHaveBeenCalledWith(
    'laboratorio',
    expect.objectContaining({ date: '2026-03-10', alunos: '30' }),
    expect.stringMatching(/^[0-9a-f]{32}$/),
  )
  expect(push).not.toHaveBeenCalled()

  const visitor = userEvent.setup()
  await visitor.click(
    screen.getByRole('button', { name: 'Copiar o código IT-abc123' }),
  )
  expect(await navigator.clipboard.readText()).toBe('IT-abc123')
  expect(await screen.findByText('Copiado')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
  expect(push).toHaveBeenCalledWith('/solicitacoes')
})

it('mostra o motivo quando o servidor recusa e volta para o formulário preenchido', async () => {
  createReservation.mockRejectedValue(
    new ApiError('Espaço já possui uma solicitação para esse dia'),
  )
  await fillForm()
  fetchBusyRooms.mockResolvedValue([
    {
      room: 'Laboratório de Informática 1',
      shift: getShiftSlot('matutino'),
    },
  ])
  await submit()
  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(
      'Espaço já possui uma solicitação para esse dia',
    ),
  )
  await waitFor(() =>
    expect(lab('Laboratório de Informática 1')).toBeDisabled(),
  )
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Próximo' })).toBeEnabled()
  expect(screen.getByLabelText('Modalidade')).toHaveValue('Presencial')
})

it('avisa do valor errado ao sair do campo, sem cobrar os vazios', async () => {
  const field = screen.getByLabelText('Participantes')
  await userEvent.type(field, '23123')
  expect(screen.queryByText('O máximo é 1000')).toBeNull()
  await userEvent.tab()
  expect(screen.getByText('O máximo é 1000')).toBeInTheDocument()
  await userEvent.clear(field)
  expect(screen.queryByText('O máximo é 1000')).toBeNull()
  expect(screen.queryByText('Campo obrigatório')).toBeNull()
})

it('tentar de novo com as mesmas respostas repete a chave do envio; mudar uma resposta troca', async () => {
  createReservation.mockRejectedValue(new ApiError('Sem conexão'))
  await fillForm()
  await submit()
  await waitFor(() => expect(createReservation).toHaveBeenCalledTimes(1))
  await next()
  await send()
  await waitFor(() => expect(createReservation).toHaveBeenCalledTimes(2))
  await userEvent.type(screen.getByLabelText('Modalidade'), '!')
  await next()
  await send()
  await waitFor(() => expect(createReservation).toHaveBeenCalledTimes(3))
  const [first, second, third] = createReservation.mock.calls.map(
    ([, , key]) => key,
  )
  expect(second).toBe(first)
  expect(third).not.toBe(first)
})

it('a sala ocupada de manhã está livre à noite, e trocar o turno limpa a escolha', async () => {
  fetchBusyRooms.mockResolvedValue([
    {
      room: 'Laboratório de Informática 1',
      shift: getShiftSlot('matutino'),
    },
  ])
  await pickDate('2026-03-10')
  await choose('Turno', /Noturno/)
  await userEvent.click(lab('Laboratório de Informática 1'))
  expect(
    screen.getByText('Selecionado: Laboratório de Informática 1'),
  ).toBeInTheDocument()
  await choose('Turno', /Matutino/)
  expect(screen.getByText('Nenhum selecionado')).toBeInTheDocument()
  await waitFor(() =>
    expect(lab('Laboratório de Informática 1')).toBeDisabled(),
  )
})
