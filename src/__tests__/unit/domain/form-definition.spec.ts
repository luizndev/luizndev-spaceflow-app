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
  definicao: FormDefinition,
  fields: Record<string, FormField>,
) => unknown

const change = (edit: Edit, id = 'laboratorio') => {
  const { definicao } = getSeedForm(id)
  edit(
    definicao,
    Object.fromEntries(getFields(definicao).map((field) => [field.id, field])),
  )
  return formDefinitionSchema.safeParse(definicao).error?.issues[0].message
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
    (definicao) => definicao.etapas[0].campos.shift(),
    /campo de data/,
  ],
  [
    'ambiente opcional',
    (_, { ambiente }) => (ambiente.obrigatorio = false),
    /"ambiente"/,
  ],
  [
    'ambiente que some',
    (_, { ambiente }) =>
      (ambiente.mostrarQuando = { campo: 'software', valor: 'Office' }),
    /"ambiente"/,
  ],
  [
    'lista sem opções',
    (_, { software }) => (software.opcoes = []),
    /Adicione opções/,
  ],
  [
    'opções repetidas',
    (_, { equipamento }) => equipamento.opcoes!.push(equipamento.opcoes![0]),
    /repetidas/,
  ],
  [
    'condição para opção que não existe',
    (_, { link }) => (link.mostrarQuando!.valor = 'X'),
    /depende/,
  ],
  [
    'condição para campo que vem depois',
    (_, { modalidade }) =>
      (modalidade.mostrarQuando = { campo: 'software', valor: 'Office' }),
    /depende/,
  ],
  [
    'turno opcional',
    (_, { turno }) => (turno.obrigatorio = false),
    /obrigatório de turno/,
  ],
  [
    'turno escrito à mão',
    (_, { turno }) => (turno.tipo = 'texto'),
    /obrigatório de turno/,
  ],
  [
    'outra pergunta como turno',
    (_, { modalidade }) => (modalidade.papel = 'periodo'),
    /Só a pergunta de turno/,
  ],
  [
    'hora de início em pergunta de texto',
    (_, { modalidade }) => (modalidade.papel = 'inicio'),
    /tipo Horário/,
  ],
  [
    'hora de início sem a de fim',
    (_, { modalidade }) =>
      Object.assign(modalidade, { tipo: 'horario', papel: 'inicio' }),
    /Hora de fim/,
  ],
  [
    'foto fora da lista',
    (definicao) => (definicao.imagem = '../../segredo'),
    /foto/,
  ],
])('recusa %s', (_, edit, message) => {
  expect(change(edit)).toMatch(message)
})

it('aceita foto enviada pela administração', () => {
  expect(
    change((definicao) => (definicao.imagem = 'enviada:abc123')),
  ).toBeUndefined()
  expect(change((definicao) => (definicao.imagem = 'enviada:../x'))).toMatch(
    /foto/,
  )
  expect(getPhotoUrl('enviada:abc123')).toBe('/api/fotos/abc123')
  expect(getPhotoUrl('sala')).toBe('/ambientes/sala.jpg')
})

it('bloquear exige ambiente de lista', () => {
  expect(
    change((definicao) => (definicao.bloqueio = 'dia'), 'equipamento'),
  ).toMatch(/lista ou espaço com foto/)
})

it('diz em que etapa e campo está o problema', () => {
  const form = getSeedForm('equipamento')
  form.definicao.etapas[1].campos[0].rotulo = ''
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
  const etapas = [
    {
      campos: [
        { id: 'campo', rotulo: 'Precisa de apoio?' },
        {
          id: 'campo2',
          rotulo: 'Qual apoio',
          mostrarQuando: { campo: 'campo', valor: 'Sim' },
        },
      ],
    },
  ]
  expect(getFields(nameNewFields(partial<FormDefinition>({ etapas })))).toEqual(
    [
      { id: 'precisaDeApoio', rotulo: 'Precisa de apoio?' },
      {
        id: 'qualApoio',
        rotulo: 'Qual apoio',
        mostrarQuando: { campo: 'precisaDeApoio', valor: 'Sim' },
      },
    ],
  )
})
