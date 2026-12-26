import { keysOf } from '@/lib/object'
import { z } from 'zod'
import {
  FIELD_ROLES,
  FIELD_TYPES,
  type FieldRole,
  FORM_COLORS,
  HAS_OPTIONS,
  HAS_SCALE,
  LOCKS,
  MAX_SCALE,
  ROOM_TYPES,
  TIME_ROLES,
} from './form-options.constants'
import { isPhoto } from './form-photos'

const MAX_TEXT = 500

type Definition = z.infer<typeof definitionFields>
const text = (label: string, max = MAX_TEXT) =>
  z
    .string(`Preencha ${label}`)
    .trim()
    .min(1, `Preencha ${label}`)
    .max(max, `${label}: use até ${max} caracteres`)
const optionalText = z.string().trim().max(MAX_TEXT).optional()
const days = z
  .number('Informe os dias')
  .int()
  .min(0, 'Os dias não podem ser negativos')
  .max(365, 'O máximo é de 365 dias')

const option = z.object({
  valor: text('o valor da opção', 200),
  rotulo: text('o nome da opção', 200),
  imagem: z.string().refine(isPhoto, 'Escolha uma foto da lista').optional(),
  diasIndisponiveis: z.array(z.number().int().min(0).max(6)).optional(),
  antecedenciaDias: days.optional(),
})

const field = z.object({
  id: z
    .string()
    .regex(
      /^[a-zA-Z][a-zA-Z0-9]{0,39}$/,
      'O código do campo usa só letras e números, sem espaço',
    ),
  tipo: z.enum(keysOf(FIELD_TYPES), 'Escolha o tipo do campo'),
  rotulo: text('a pergunta'),
  placeholder: optionalText,
  obrigatorio: z.boolean().optional(),
  largura: z.enum(['metade', 'inteira']).optional(),
  papel: z.enum(keysOf(FIELD_ROLES)).optional(),
  maximo: z.number().int().positive().optional(),
  rotuloMinimo: optionalText,
  rotuloMaximo: optionalText,
  mostrarQuando: z.object({ campo: z.string(), valor: z.string() }).optional(),
  opcoes: z
    .array(
      z.object({
        grupo: text('o grupo das opções', 100),
        itens: z.array(option).max(200),
      }),
    )
    .max(20)
    .optional(),
})

const step = z.object({
  titulo: text('o título da etapa', 80),
  descricao: optionalText,
  campos: z.array(field).min(1, 'Cada etapa precisa de uma pergunta').max(30),
})

export type FieldOption = z.infer<typeof option>
export type FormField = z.infer<typeof field>
export type OptionGroup = NonNullable<FormField['opcoes']>[number]
export type FormStep = z.infer<typeof step>

export const getFields = (definition: Pick<Definition, 'etapas'>) =>
  definition.etapas.flatMap(({ campos }) => campos)
export const getOptions = (item: Pick<FormField, 'opcoes'>) =>
  (item.opcoes ?? []).flatMap(({ itens }) => itens)
export const findFieldByRole = (
  definition: Pick<Definition, 'etapas'>,
  role: FieldRole,
) => getFields(definition).find(({ papel }) => papel === role)
export const findFileField = (definition: Pick<Definition, 'etapas'>) =>
  getFields(definition).find(({ tipo }) => tipo === 'arquivo')

const hasRepeated = (values: string[]) => new Set(values).size !== values.length

function findProblem(definition: Definition): string | null {
  const fields = getFields(definition)
  const place = fields.find(({ id }) => id === 'ambiente')
  const dates = fields.filter(({ tipo }) => tipo === 'data')

  if (hasRepeated(fields.map(({ id }) => id)))
    return 'Há dois campos com o mesmo código'
  if (fields.some(({ id }) => id === 'terms'))
    return 'O código "terms" é reservado'
  if (dates.length !== 1 || dates[0].id !== 'data' || dates[0].mostrarQuando) {
    return 'O formulário precisa de um campo de data, com o código "data" e sempre visível'
  }
  if (
    !place ||
    !ROOM_TYPES.includes(place.tipo) ||
    !place.obrigatorio ||
    place.mostrarQuando
  ) {
    return 'O formulário precisa de um campo obrigatório com o código "ambiente", de texto, lista ou espaço com foto'
  }
  if (fields.filter(({ tipo }) => tipo === 'arquivo').length > 1)
    return 'Use no máximo um campo de arquivo'
  if (definition.bloqueio !== 'nenhum' && place.tipo === 'texto') {
    return 'Para bloquear o ambiente, ele precisa ser uma lista ou espaço com foto'
  }
  if (
    definition.bloqueio === 'turno' &&
    !fields.some(
      (item) =>
        item.papel === 'periodo' && item.obrigatorio && !item.mostrarQuando,
    )
  ) {
    return 'Para bloquear por turno, marque um campo obrigatório como Turno'
  }

  const times = fields.filter(
    ({ papel }) => papel && TIME_ROLES.includes(papel),
  )
  if (times.some(({ tipo }) => tipo !== 'horario'))
    return 'Hora de início e de fim precisam ser perguntas do tipo Horário'
  if (
    times.length > 0 &&
    (times.length !== 2 || times[0].papel === times[1].papel)
  ) {
    return 'Marque uma pergunta como Hora de início e outra como Hora de fim'
  }

  for (const [index, item] of fields.entries()) {
    if (item.tipo === 'caixas' && item.papel === 'periodo')
      return `"${item.rotulo}" aceita várias respostas e não pode ser o Turno`
    if (
      HAS_SCALE.includes(item.tipo) &&
      item.maximo &&
      (item.maximo < 2 || item.maximo > MAX_SCALE)
    ) {
      return `A escala de "${item.rotulo}" vai de 2 a ${MAX_SCALE}`
    }
    if (HAS_OPTIONS.includes(item.tipo)) {
      const values = getOptions(item).map(({ valor }) => valor)
      if (values.length === 0) return `Adicione opções em "${item.rotulo}"`
      if (hasRepeated(values)) return `Há opções repetidas em "${item.rotulo}"`
      if (hasRepeated((item.opcoes ?? []).map(({ grupo }) => grupo)))
        return `Há grupos repetidos em "${item.rotulo}"`
    }
    const { mostrarQuando } = item
    if (mostrarQuando) {
      const source = fields
        .slice(0, index)
        .find(({ id }) => id === mostrarQuando.campo)
      if (
        !source ||
        !getOptions(source).some(({ valor }) => valor === mostrarQuando.valor)
      ) {
        return `"${item.rotulo}" depende de uma opção que não existe em um campo anterior`
      }
    }
  }
  return null
}

const definitionFields = z.object({
  prefixo: z
    .string()
    .regex(
      /^[A-Z]{2,6}$/,
      'O prefixo do código usa de 2 a 6 letras maiúsculas',
    ),
  cor: z.enum(keysOf(FORM_COLORS), 'Escolha uma cor'),
  imagem: z
    .string('Escolha uma foto da lista')
    .refine(isPhoto, 'Escolha uma foto da lista'),
  antecedenciaDias: days,
  bloqueio: z.enum(keysOf(LOCKS), 'Escolha como bloquear o ambiente'),
  forumPorEmail: z.boolean(),
  termos: text('os termos', 2000),
  etapas: z.array(step).min(1, 'O formulário precisa de uma etapa').max(10),
})

export const formDefinitionSchema = definitionFields.superRefine(
  (definition, context) => {
    const message = findProblem(definition)
    if (message) context.addIssue({ code: 'custom', message })
  },
)

export const formSchema = z.object({
  id: z
    .string()
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      'O endereço usa letras minúsculas, números e hífen',
    )
    .max(40),
  nome: text('o nome', 60),
  descricao: text('a descrição', 300),
  ordem: z.number('Informe a posição').int().min(0).max(999),
  ativo: z.boolean(),
  definicao: formDefinitionSchema,
})

export type FormDefinition = z.infer<typeof formDefinitionSchema>
export type ReservationForm = z.infer<typeof formSchema>
