import { keysOf } from '@/utils/object'
import { z } from 'zod'
import {
  COLUMN_TYPES,
  FIELD_ROLES,
  FIELD_TYPES,
  FORM_COLORS,
  HAS_OPTIONS,
  HAS_SCALE,
  LOCKS,
  MAX_COLUMNS,
  MAX_SCALE,
  ROOM_TYPES,
  TIME_ROLES,
} from '@/constants/form-options.constants'
import { getFields, getOptions } from '@/modules/forms/form-fields'
import { isPhoto } from '@/modules/forms/form-photos'
import { shiftSlotSchema } from './shift.schema'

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
  value: text('o valor da opção', 200),
  label: text('o nome da opção', 200),
  image: z.string().refine(isPhoto, 'Escolha uma foto da lista').optional(),
  unavailableDays: z.array(z.number().int().min(0).max(6)).optional(),
  leadDays: days.optional(),
  shift: shiftSlotSchema.optional(),
})

const fieldId = z
  .string()
  .regex(
    /^[a-zA-Z][a-zA-Z0-9]{0,39}$/,
    'O código do campo usa só letras e números, sem espaço',
  )

const column = z.object({
  id: fieldId,
  label: text('o nome do campo do item', 80),
  type: z.enum(keysOf(COLUMN_TYPES), 'Escolha o tipo do campo do item'),
  placeholder: optionalText,
  choices: z.array(text('a opção', 80)).max(20).optional(),
})

const field = z.object({
  id: fieldId,
  type: z.enum(keysOf(FIELD_TYPES), 'Escolha o tipo do campo'),
  label: text('a pergunta'),
  placeholder: optionalText,
  required: z.boolean().optional(),
  width: z.enum(['metade', 'inteira']).optional(),
  role: z.enum(keysOf(FIELD_ROLES)).optional(),
  max: z.number().int().positive().optional(),
  minLabel: optionalText,
  maxLabel: optionalText,
  showWhen: z.object({ field: z.string(), value: z.string() }).optional(),
  options: z
    .array(
      z.object({
        group: text('o grupo das opções', 100),
        items: z.array(option).max(200),
      }),
    )
    .max(20)
    .optional(),
  itemName: z.string().trim().max(40).optional(),
  columns: z.array(column).max(MAX_COLUMNS).optional(),
})

const step = z.object({
  title: text('o título da etapa', 80),
  description: optionalText,
  fields: z.array(field).min(1, 'Cada etapa precisa de uma pergunta').max(30),
})

export type FieldOption = z.infer<typeof option>

export type FormField = z.infer<typeof field>

export type ItemColumn = z.infer<typeof column>

export type OptionGroup = NonNullable<FormField['options']>[number]

export type FormStep = z.infer<typeof step>

function findColumnProblem({ label, columns = [] }: FormField) {
  if (columns.length === 0)
    return `Adicione os campos de cada item em "${label}"`
  if (hasRepeated(columns.map(({ id }) => id)))
    return `Há campos com o mesmo código em "${label}"`
  const empty = columns.find(
    ({ type, choices = [] }) => type === 'selecao' && choices.length === 0,
  )
  return empty ? `Adicione opções em "${empty.label}"` : null
}

const hasRepeated = (values: string[]) => new Set(values).size !== values.length

function findProblem(definition: Definition): string | null {
  const fields = getFields(definition)
  const place = fields.find(({ id }) => id === 'room')
  const dates = fields.filter(({ type }) => type === 'data')
  const shifts = fields.filter(({ type }) => type === 'turno')

  if (hasRepeated(fields.map(({ id }) => id)))
    return 'Há dois campos com o mesmo código'
  if (fields.some(({ id }) => id === 'terms'))
    return 'O código "terms" é reservado'
  if (dates.length !== 1 || dates[0].id !== 'date' || dates[0].showWhen) {
    return 'O formulário precisa de um campo de data, com o código "date" e sempre visível'
  }
  if (
    shifts.length !== 1 ||
    shifts[0].id !== 'shift' ||
    shifts[0].role !== 'periodo' ||
    !shifts[0].required ||
    shifts[0].showWhen
  ) {
    return 'O formulário precisa de um campo obrigatório de turno, com o código "shift" e sempre visível'
  }
  if (fields.filter(({ role }) => role === 'periodo').length > 1)
    return 'Só a pergunta de turno pode ser o Turno'
  if (
    !place ||
    !ROOM_TYPES.includes(place.type) ||
    !place.required ||
    place.showWhen
  ) {
    return 'O formulário precisa de um campo obrigatório com o código "room", de texto, lista ou espaço com foto'
  }
  if (fields.filter(({ type }) => type === 'arquivo').length > 1)
    return 'Use no máximo um campo de arquivo'
  if (definition.lock !== 'nenhum' && place.type === 'texto') {
    return 'Para bloquear o ambiente, ele precisa ser uma lista ou espaço com foto'
  }

  const times = fields.filter(({ role }) => role && TIME_ROLES.includes(role))
  if (times.some(({ type }) => type !== 'horario'))
    return 'Hora de início e de fim precisam ser perguntas do tipo Horário'
  if (
    times.length > 0 &&
    (times.length !== 2 || times[0].role === times[1].role)
  ) {
    return 'Marque uma pergunta como Hora de início e outra como Hora de fim'
  }

  for (const [index, item] of fields.entries()) {
    if (
      HAS_SCALE.includes(item.type) &&
      item.max &&
      (item.max < 2 || item.max > MAX_SCALE)
    ) {
      return `A escala de "${item.label}" vai de 2 a ${MAX_SCALE}`
    }
    if (HAS_OPTIONS.includes(item.type)) {
      const values = getOptions(item).map(({ value }) => value)
      if (values.length === 0) return `Adicione opções em "${item.label}"`
      if (hasRepeated(values)) return `Há opções repetidas em "${item.label}"`
      if (hasRepeated((item.options ?? []).map(({ group }) => group)))
        return `Há grupos repetidos em "${item.label}"`
    }
    if (item.type === 'itens') {
      const problem = findColumnProblem(item)
      if (problem) return problem
    }
    const { showWhen } = item
    if (showWhen) {
      const source = fields
        .slice(0, index)
        .find(({ id }) => id === showWhen.field)
      if (
        !source ||
        !getOptions(source).some(({ value }) => value === showWhen.value)
      ) {
        return `"${item.label}" depende de uma opção que não existe em um campo anterior`
      }
    }
  }
  return null
}

const definitionFields = z.object({
  prefix: z
    .string()
    .regex(
      /^[A-Z]{2,6}$/,
      'O prefixo do código usa de 2 a 6 letras maiúsculas',
    ),
  color: z.enum(keysOf(FORM_COLORS), 'Escolha uma cor'),
  image: z
    .string('Escolha uma foto da lista')
    .refine(isPhoto, 'Escolha uma foto da lista'),
  leadDays: days,
  lock: z.enum(keysOf(LOCKS), 'Escolha como bloquear o ambiente'),
  emailForum: z.boolean(),
  terms: text('os termos', 2000),
  steps: z.array(step).min(1, 'O formulário precisa de uma etapa').max(10),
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
  name: text('o nome', 60),
  description: text('a descrição', 300),
  position: z.number('Informe a posição').int().min(0).max(999),
  isActive: z.boolean(),
  definition: formDefinitionSchema,
})

export type FormDefinition = z.infer<typeof formDefinitionSchema>

export type ReservationForm = z.infer<typeof formSchema>
