import { partial } from '../../support/partial'
import type { DynamicFormState } from '@/hooks/use-dynamic-form'
import type {
  FormDefinition,
  FormField,
} from '@/schemas/form-definition.schema'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { DynamicField } from '@/app/(Authenticated)/solicitacoes/nova/[type]/_components/dynamic-field'
import { createAnswersSchema } from '@/schemas/form-answers.schema'
import { buildAnswers, type FieldValue } from '@/modules/forms/form-answers'

const options = [
  {
    group: 'G',
    items: ['Som', 'Luz', 'Palco'].map((value) => ({ value, label: value })),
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
      definition={partial<FormDefinition>({ lock: 'nenhum', steps: [] })}
    />
  )
}
const setup = (
  field: Partial<FormField> & Pick<FormField, 'type'>,
  initial: FieldValue = '',
) =>
  render(
    <Harness field={{ id: 'x', label: 'Campo', ...field }} initial={initial} />,
  )

it('múltipla escolha guarda uma, e caixas guardam várias na ordem do formulário', async () => {
  const { unmount } = setup({ type: 'escolha', options })
  await userEvent.click(screen.getByRole('radio', { name: 'Luz' }))
  expect(value).toBe('Luz')
  unmount()
  setup({ type: 'caixas', options }, [])
  await userEvent.click(screen.getByRole('checkbox', { name: 'Palco' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Som' }))
  expect(value).toEqual(['Som', 'Palco'])
})

it('multi-select marca um, vários ou todos, com busca e grupos', async () => {
  setup(
    {
      type: 'multiselecao',
      options: [
        ...options,
        { group: 'Extras', items: [{ value: 'cafe', label: 'Café' }] },
      ],
    },
    [],
  )
  await userEvent.click(screen.getByLabelText('Campo'))
  expect(screen.getByRole('group', { name: 'Extras' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('checkbox', { name: 'Café' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Som' }))
  expect(value).toEqual(['Som', 'cafe'])
  await userEvent.click(
    screen.getByRole('checkbox', { name: 'Selecionar todos' }),
  )
  expect(value).toEqual(expect.arrayContaining(['Som', 'Luz', 'Palco', 'cafe']))
  await userEvent.type(screen.getByLabelText('Pesquisar opção'), 'extras')
  await userEvent.click(
    screen.getByRole('checkbox', { name: 'Selecionar os encontrados' }),
  )
  expect(value).not.toContain('cafe')
  expect(value).toContain('Som')
})

it('lista de itens adiciona, preenche e remove', async () => {
  setup(
    {
      type: 'itens',
      itemName: 'software',
      columns: [
        { id: 'name', label: 'Nome', type: 'texto' },
        {
          id: 'license',
          label: 'Licença',
          type: 'selecao',
          choices: ['Pago', 'Gratuito'],
        },
      ],
    },
    [],
  )
  await userEvent.type(screen.getByLabelText('Nome'), 'Blender')
  expect(value).toEqual([{ name: 'Blender', license: '' }])
  expect(
    screen.queryByRole('button', { name: /^Remover/ }),
  ).not.toBeInTheDocument()
  await userEvent.click(
    screen.getByRole('button', { name: 'Adicionar software' }),
  )
  await userEvent.type(screen.getAllByLabelText('Nome')[1], 'Maya')
  await userEvent.click(
    screen.getByRole('button', { name: 'Remover software 1' }),
  )
  expect(value).toEqual([{ name: 'Maya', license: '' }])
})

it('escala e estrelas guardam a nota, e parágrafo é uma área de texto', async () => {
  const { unmount } = setup({ type: 'escala', max: 3 })
  await userEvent.click(screen.getByRole('radio', { name: '3' }))
  expect(value).toBe('3')
  unmount()
  const stars = setup({ type: 'classificacao' })
  await userEvent.click(screen.getByRole('radio', { name: '4 de 5' }))
  expect(value).toBe('4')
  stars.unmount()
  setup({ type: 'paragrafo' })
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
    const { container } = setup({ type: 'arquivo' }, null)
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
    setup({ type: 'arquivo' }, new File(['x'], 'certo.pdf'))
    drop(new File(['x'], 'programa.exe'))
    expect((value as File).name).toBe('certo.pdf')
  })
})

it('o servidor valida os tipos novos e escreve a resposta por extenso', () => {
  const fields: FormField[] = [
    { id: 'date', type: 'data', label: 'Data', required: true },
    { id: 'apoio', type: 'caixas', label: 'Apoio', options },
    { id: 'nota', type: 'escala', label: 'Nota', max: 5 },
    { id: 'dia', type: 'dia', label: 'Dia' },
    { id: 'hora', type: 'horario', label: 'Hora' },
  ]
  const definition = partial<FormDefinition>({
    leadDays: 0,
    steps: [{ fields }],
  })
  const parse = (changes: object) =>
    createAnswersSchema(definition, '2026-03-02').safeParse({
      date: '2026-03-10',
      terms: true,
      ...changes,
    })
  const { data } = parse({
    apoio: ['Som', 'Luz'],
    nota: '4',
    dia: '2026-03-05',
    hora: '14:30',
  })
  expect(buildAnswers(definition, data!).map(({ value }) => value)).toEqual([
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
