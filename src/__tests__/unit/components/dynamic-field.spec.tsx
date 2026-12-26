import { partial } from '../../support/partial'
import type { DynamicFormState } from '@/hooks/use-dynamic-form'
import type {
  FormDefinition,
  FormField,
} from '@/schemas/form-definition.schema'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { DynamicField } from '@/app/(Authenticated)/solicitacoes/nova/[tipo]/_components/dynamic-field'
import { createAnswersSchema } from '@/schemas/form-answers.schema'
import { buildAnswers, type FieldValue } from '@/modules/forms/form-answers'

const opcoes = [
  {
    grupo: 'G',
    itens: ['Som', 'Luz', 'Palco'].map((valor) => ({ valor, rotulo: valor })),
  },
]
let value: FieldValue
function Harness({
  field,
  initial,
}: {
  field: FormField
  initial: FieldValue
}) {
  const [current, setCurrent] = useState(initial)
  value = current
  const form = partial<DynamicFormState>({
    values: { [field.id]: current },
    getError: () => undefined,
    visit: () => {},
    setValue: (_: string, next: FieldValue) => setCurrent(next),
  })
  return (
    <DynamicField
      field={field}
      form={form}
      definicao={partial<FormDefinition>({ bloqueio: 'nenhum', etapas: [] })}
    />
  )
}
const setup = (
  field: Partial<FormField> & Pick<FormField, 'tipo'>,
  initial: FieldValue = '',
) =>
  render(
    <Harness
      field={{ id: 'x', rotulo: 'Campo', ...field }}
      initial={initial}
    />,
  )

it('múltipla escolha guarda uma, e caixas guardam várias na ordem do formulário', async () => {
  const { unmount } = setup({ tipo: 'escolha', opcoes })
  await userEvent.click(screen.getByRole('radio', { name: 'Luz' }))
  expect(value).toBe('Luz')
  unmount()
  setup({ tipo: 'caixas', opcoes }, [])
  await userEvent.click(screen.getByRole('checkbox', { name: 'Palco' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Som' }))
  expect(value).toEqual(['Som', 'Palco'])
})

it('escala e estrelas guardam a nota, e parágrafo é uma área de texto', async () => {
  const { unmount } = setup({ tipo: 'escala', maximo: 3 })
  await userEvent.click(screen.getByRole('radio', { name: '3' }))
  expect(value).toBe('3')
  unmount()
  const stars = setup({ tipo: 'classificacao' })
  await userEvent.click(screen.getByRole('radio', { name: '4 de 5' }))
  expect(value).toBe('4')
  stars.unmount()
  setup({ tipo: 'paragrafo' })
  expect(screen.getByRole('textbox', { name: 'Campo' }).tagName).toBe(
    'TEXTAREA',
  )
})

describe('arquivo', () => {
  beforeEach(() => {
    URL.createObjectURL = () => 'blob:foto'
    URL.revokeObjectURL = () => {}
  })
  const drop = (file: File) =>
    fireEvent.drop(
      screen.getByLabelText(/Arraste o arquivo/).closest('label')!,
      { dataTransfer: { files: [file] } },
    )

  it('mostra o tipo do PDF e a miniatura da foto, e deixa tirar', async () => {
    const { container } = setup({ tipo: 'arquivo' }, null)
    drop(new File(['%PDF-'], 'aula.pdf'))
    expect(screen.getByText('PDF · 1 KB')).toBeInTheDocument()
    drop(new File(['x'], 'foto.png'))
    expect(screen.queryByText('aula.pdf')).toBeNull()
    expect(container.querySelector('img')).toHaveAttribute('src', 'blob:foto')
    await userEvent.click(
      screen.getByRole('button', { name: 'Tirar foto.png' }),
    )
    expect(value).toBeNull()
  })

  it('um arquivo recusado não troca o que já estava certo', () => {
    setup({ tipo: 'arquivo' }, new File(['x'], 'certo.pdf'))
    drop(new File(['x'], 'programa.exe'))
    expect((value as File).name).toBe('certo.pdf')
  })
})

it('o servidor valida os tipos novos e escreve a resposta por extenso', () => {
  const campos: FormField[] = [
    { id: 'data', tipo: 'data', rotulo: 'Data', obrigatorio: true },
    { id: 'apoio', tipo: 'caixas', rotulo: 'Apoio', opcoes },
    { id: 'nota', tipo: 'escala', rotulo: 'Nota', maximo: 5 },
    { id: 'dia', tipo: 'dia', rotulo: 'Dia' },
    { id: 'hora', tipo: 'horario', rotulo: 'Hora' },
  ]
  const definicao = partial<FormDefinition>({
    antecedenciaDias: 0,
    etapas: [{ campos }],
  })
  const parse = (changes: object) =>
    createAnswersSchema(definicao, '2026-03-02').safeParse({
      data: '2026-03-10',
      terms: true,
      ...changes,
    })
  const { data } = parse({
    apoio: ['Som', 'Luz'],
    nota: '4',
    dia: '2026-03-05',
    hora: '14:30',
  })
  expect(buildAnswers(definicao, data!).map(({ valor }) => valor)).toEqual([
    'Som, Luz',
    '4 de 5',
    '05/03/2026',
    '14:30',
  ])
  const { error } = parse({
    apoio: ['Som', 'Fogo'],
    nota: '6',
    dia: '2026-02-30',
    hora: '25:00',
  })
  expect(error?.issues.map(({ path }) => path[0])).toEqual([
    'apoio',
    'nota',
    'dia',
    'hora',
  ])
})
