import { partial } from '../../support/partial'
import {
  type FormDefinition,
  formDefinitionSchema,
  type FormField,
  formSchema,
} from '@/schemas/form-definition.schema'
import { getFields } from '@/modules/forms/form-fields'
import {
  getFormProblems,
  nameNewFields,
  NEW_FORM,
  toFieldId,
  toSlug,
} from '@/modules/forms/form-editing'
import { getPhotoUrl } from '@/modules/forms/form-photos'
import { getSeedForm, seedForms } from '../../support/forms'

type Edit = (
  definition: FormDefinition,
  fields: Record<string, FormField>,
) => unknown

const change = (edit: Edit, id = 'laboratorio') => {
  const { definition } = getSeedForm(id)
  edit(
    definition,
    Object.fromEntries(getFields(definition).map((field) => [field.id, field])),
  )
  return formDefinitionSchema.safeParse(definition).error?.issues[0].message
}

it('os formulários da migração são válidos', () => {
  seedForms().forEach((form) =>
    expect(formSchema.safeParse(form).error).toBeUndefined(),
  )
})

it.each<[string, Edit, RegExp]>([
  [
    'código repetido',
    (_, { alunos }) => (alunos.id = 'modalidade'),
    /mesmo código/,
  ],
  ['código reservado', (_, { alunos }) => (alunos.id = 'terms'), /reservado/],
  [
    'sem data',
    (definition) => definition.steps[0].fields.shift(),
    /campo de data/,
  ],
  ['ambiente opcional', (_, { room }) => (room.required = false), /"room"/],
  [
    'ambiente que some',
    (_, { room }) => (room.showWhen = { field: 'software', value: 'Office' }),
    /"room"/,
  ],
  [
    'lista de itens sem campos',
    (_, { outrosSoftwares }) => (outrosSoftwares.columns = []),
    /Adicione os campos/,
  ],
  [
    'campos do item repetidos',
    (_, { outrosSoftwares }) => (outrosSoftwares.columns![1].id = 'name'),
    /mesmo código/,
  ],
  [
    'campo do item sem opções',
    (_, { outrosSoftwares }) => (outrosSoftwares.columns![1].choices = []),
    /Adicione opções em "Pago ou gratuito"/,
  ],
  [
    'lista sem opções',
    (_, { software }) => (software.options = []),
    /Adicione opções/,
  ],
  [
    'opções repetidas',
    (_, { equipamento }) => equipamento.options!.push(equipamento.options![0]),
    /repetidas/,
  ],
  [
    'condição para opção que não existe',
    (_, { outrosSoftwares }) => (outrosSoftwares.showWhen!.value = 'X'),
    /depende/,
  ],
  [
    'condição para campo que vem depois',
    (_, { modalidade }) =>
      (modalidade.showWhen = { field: 'software', value: 'Office' }),
    /depende/,
  ],
  [
    'turno opcional',
    (_, { shift }) => (shift.required = false),
    /obrigatório de turno/,
  ],
  [
    'turno escrito à mão',
    (_, { shift }) => (shift.type = 'texto'),
    /obrigatório de turno/,
  ],
  [
    'outra pergunta como turno',
    (_, { modalidade }) => (modalidade.role = 'periodo'),
    /Só a pergunta de turno/,
  ],
  [
    'hora de início em pergunta de texto',
    (_, { modalidade }) => (modalidade.role = 'inicio'),
    /tipo Horário/,
  ],
  [
    'hora de início sem a de fim',
    (_, { modalidade }) =>
      Object.assign(modalidade, { type: 'horario', role: 'inicio' }),
    /Hora de fim/,
  ],
  [
    'foto fora da lista',
    (definition) => (definition.image = '../../segredo'),
    /foto/,
  ],
])('recusa %s', (_, edit, message) => {
  expect(change(edit)).toMatch(message)
})

it('aceita foto enviada pela administração', () => {
  expect(
    change((definition) => (definition.image = 'enviada:abc123')),
  ).toBeUndefined()
  expect(change((definition) => (definition.image = 'enviada:../x'))).toMatch(
    /foto/,
  )
  expect(getPhotoUrl('enviada:abc123')).toBe('/api/fotos/abc123')
  expect(getPhotoUrl('sala')).toBe('/ambientes/sala.jpg')
})

it('bloquear exige ambiente de lista', () => {
  expect(
    change((definition) => (definition.lock = 'dia'), 'equipamento'),
  ).toMatch(/lista ou espaço com foto/)
})

it('diz em que etapa e campo está o problema', () => {
  const form = getSeedForm('equipamento')
  form.definition.steps[1].fields[0].label = ''
  expect(getFormProblems(form)).toContain(
    'Etapa 2, pergunta 1: Preencha a pergunta',
  )
  expect(getFormProblems(NEW_FORM).length).toBeGreaterThan(0)
})

it('cria códigos e endereços a partir do nome', () => {
  expect(toSlug('  Sala de Áudio & Vídeo ')).toBe('sala-de-audio-video')
  expect(toFieldId('Nome do software', [])).toBe('nomeDoSoftware')
  expect(toFieldId('Tema', ['tema', 'tema2'])).toBe('tema3')
})

it('dá nome aos campos novos e mantém a condição que depende deles', () => {
  const steps = [
    {
      fields: [
        { id: 'field', label: 'Precisa de apoio?' },
        {
          id: 'field2',
          label: 'Qual apoio',
          showWhen: { field: 'field', value: 'Sim' },
        },
      ],
    },
  ]
  expect(getFields(nameNewFields(partial<FormDefinition>({ steps })))).toEqual([
    { id: 'precisaDeApoio', label: 'Precisa de apoio?' },
    {
      id: 'qualApoio',
      label: 'Qual apoio',
      showWhen: { field: 'precisaDeApoio', value: 'Sim' },
    },
  ])
})
