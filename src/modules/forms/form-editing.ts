import type { ZodError } from 'zod'
import {
  type FieldOption,
  type FormDefinition,
  type FormField,
  formSchema,
  type FormStep,
  type ItemColumn,
  type OptionGroup,
  type ReservationForm,
} from '@/schemas/form-definition.schema'
import { getFields } from '@/modules/forms/form-fields'
import {
  type FieldType,
  HAS_OPTIONS,
  TIME_ROLES,
} from '@/constants/form-options.constants'

const DATE_FIELD: FormField = {
  id: 'date',
  type: 'data',
  label: 'Data da reserva',
  required: true,
}
const SHIFT_FIELD: FormField = {
  id: 'shift',
  type: 'turno',
  label: 'Turno',
  role: 'periodo',
  required: true,
}
const ROOM_FIELD: FormField = {
  id: 'room',
  type: 'texto',
  label: 'Ambiente',
  required: true,
}

export const NEW_FORM: ReservationForm = {
  id: '',
  name: '',
  description: '',
  position: 10,
  isActive: false,
  definition: {
    prefix: '',
    color: 'verde',
    image: 'sala',
    leadDays: 7,
    lock: 'nenhum',
    emailForum: false,
    terms: 'Li e aceito os termos de uso.',
    steps: [
      {
        title: 'Sobre a reserva',
        description: '',
        fields: [DATE_FIELD, SHIFT_FIELD, ROOM_FIELD],
      },
    ],
  },
}

const removeAccents = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '')
const toWords = (text: string): string[] =>
  removeAccents(text)
    .toLowerCase()
    .match(/[a-z0-9]+/g) ?? []

export const toSlug = (text: string) => toWords(text).join('-')

export function toFieldId(text: string, usedIds: string[]) {
  const [first = 'field', ...others] = toWords(text)
  const base =
    `${/^\d/.test(first) ? 'field' : ''}${first}${others.map((word) => word[0].toUpperCase() + word.slice(1)).join('')}`.slice(
      0,
      36,
    )
  let id = base
  for (let suffix = 2; usedIds.includes(id); suffix += 1)
    id = `${base}${suffix}`
  return id
}

const NEW_FIELD_ID = /^field\d*$/

export function nameNewFields(definition: FormDefinition): FormDefinition {
  const usedIds = getFields(definition).map(({ id }) => id)
  const names: Record<string, string> = {}
  getFields(definition)
    .filter(({ id, label }) => NEW_FIELD_ID.test(id) && label.trim())
    .forEach(({ id, label }) => {
      const name = toFieldId(label, usedIds)
      names[id] = name
      usedIds.push(name)
    })

  const rename = ({ showWhen, ...field }: FormField): FormField => ({
    ...field,
    id: names[field.id] ?? field.id,
    ...(showWhen && {
      showWhen: {
        ...showWhen,
        field: names[showWhen.field] ?? showWhen.field,
      },
    }),
  })
  return {
    ...definition,
    steps: definition.steps.map((step) => ({
      ...step,
      fields: step.fields.map(rename),
    })),
  }
}

export const replaceAt = <T>(items: T[], index: number, item: T) =>
  items.map((current, position) => (position === index ? item : current))
export const removeAt = <T>(items: T[], index: number) =>
  items.filter((_, position) => position !== index)

export function move<T>(items: T[], index: number, offset: number) {
  const target = index + offset
  if (target < 0 || target >= items.length) return items
  const moved = [...items]
  ;[moved[index], moved[target]] = [moved[target], moved[index]]
  return moved
}

const newOption = (label: string): FieldOption => ({ value: label, label })

function getFreeName(prefix: string, names: string[]) {
  let number = 1
  while (names.includes(`${prefix} ${number}`)) number += 1
  return `${prefix} ${number}`
}

const getNames = (groups: OptionGroup[]) =>
  groups.flatMap(({ items }) => items.map(({ label }) => label))
const updateGroup = (
  groups: OptionGroup[],
  index: number,
  items: FieldOption[],
) => replaceAt(groups, index, { ...groups[index], items })

export const addOption = (groups: OptionGroup[], groupIndex: number) =>
  updateGroup(groups, groupIndex, [
    ...groups[groupIndex].items,
    newOption(getFreeName('Opção', getNames(groups))),
  ])

export const addOptionGroup = (groups: OptionGroup[]): OptionGroup[] => [
  ...groups,
  {
    group: getFreeName(
      'Grupo',
      groups.map(({ group }) => group),
    ),
    items: [newOption(getFreeName('Opção', getNames(groups)))],
  },
]

export function updateOption(
  groups: OptionGroup[],
  groupIndex: number,
  index: number,
  changes: Partial<FieldOption>,
) {
  const option = groups[groupIndex].items[index]
  const followsName = option.value === option.label
  const next = {
    ...option,
    ...changes,
    ...(changes.label !== undefined && followsName && { value: changes.label }),
  }
  return updateGroup(
    groups,
    groupIndex,
    replaceAt(groups[groupIndex].items, index, next),
  )
}

export function removeOption(
  groups: OptionGroup[],
  groupIndex: number,
  index: number,
) {
  const items = removeAt(groups[groupIndex].items, index)
  return items.length > 0
    ? updateGroup(groups, groupIndex, items)
    : removeAt(groups, groupIndex)
}

export function pasteOptions(
  groups: OptionGroup[],
  groupIndex: number,
  index: number,
  lines: string[],
) {
  const [first = '', ...others] = lines
  const renamed = updateOption(groups, groupIndex, index, { label: first })
  const { items } = renamed[groupIndex]
  return updateGroup(renamed, groupIndex, [
    ...items.slice(0, index + 1),
    ...others.map(newOption),
    ...items.slice(index + 1),
  ])
}

export const FIXED_FIELDS = ['date', 'shift', 'room']
const isFixed = ({ id }: FormField) => FIXED_FIELDS.includes(id)

const mapSteps = (
  definition: FormDefinition,
  change: (step: FormStep, index: number) => FormStep,
): FormDefinition => ({ ...definition, steps: definition.steps.map(change) })
const mapFields = (
  definition: FormDefinition,
  change: (fields: FormField[]) => FormField[],
) => mapSteps(definition, (step) => ({ ...step, fields: change(step.fields) }))
const createId = (definition: FormDefinition) =>
  toFieldId(
    'field',
    getFields(definition).map(({ id }) => id),
  )

export const updateField = (
  definition: FormDefinition,
  id: string,
  changes: Partial<FormField>,
) =>
  mapFields(definition, (fields) =>
    fields.map((field) => (field.id === id ? { ...field, ...changes } : field)),
  )

export const removeField = (definition: FormDefinition, id: string) =>
  mapFields(definition, (fields) => fields.filter((field) => field.id !== id))

const insertNextTo = (
  definition: FormDefinition,
  targetId: string,
  field: FormField,
  offset: number,
) =>
  mapFields(definition, (fields) => {
    const index = fields.findIndex(({ id }) => id === targetId)
    return index < 0 ? fields : fields.toSpliced(index + offset, 0, field)
  })

const appendField = (
  definition: FormDefinition,
  stepIndex: number,
  field: FormField,
) =>
  mapSteps(definition, (step, index) =>
    index === stepIndex ? { ...step, fields: [...step.fields, field] } : step,
  )

export type FieldPosition =
  | { fieldId: string; stepIndex?: undefined }
  | { stepIndex: number; fieldId?: undefined }

export interface InsertedField {
  id: string
  definition: FormDefinition
}

export function addField(
  definition: FormDefinition,
  after: FieldPosition,
  type: FieldType = 'texto',
): InsertedField {
  const field: FormField = {
    id: createId(definition),
    type,
    label: '',
    ...(type !== 'aviso' && { required: false }),
    width: 'inteira',
  }
  return {
    id: field.id,
    definition:
      after.fieldId !== undefined
        ? insertNextTo(definition, after.fieldId, field, 1)
        : appendField(definition, after.stepIndex, field),
  }
}

export function duplicateField(
  definition: FormDefinition,
  id: string,
): InsertedField | null {
  const original = getFields(definition).find((field) => field.id === id)
  if (!original) return null
  const copy = { ...original, id: createId(definition) }
  return { id: copy.id, definition: insertNextTo(definition, id, copy, 1) }
}

const STEP_TARGET = 'etapa:'
export const getStepTarget = (index: number) => `${STEP_TARGET}${index}`

export function moveField(
  definition: FormDefinition,
  id: string,
  targetId: string,
) {
  if (id === targetId) return definition
  const ids = getFields(definition).map((field) => field.id)
  const field = getFields(definition)[ids.indexOf(id)]
  if (!field) return definition
  const others = removeField(definition, id)
  if (targetId.startsWith(STEP_TARGET))
    return appendField(
      others,
      Number(targetId.slice(STEP_TARGET.length)),
      field,
    )
  return insertNextTo(
    others,
    targetId,
    field,
    ids.indexOf(id) < ids.indexOf(targetId) ? 1 : 0,
  )
}

export const newColumn = (columns: ItemColumn[]): ItemColumn => ({
  id: toFieldId(
    'field',
    columns.map(({ id }) => id),
  ),
  label: getFreeName(
    'Campo',
    columns.map(({ label }) => label),
  ),
  type: 'texto',
})

const TYPE_SETTINGS = {
  itemName: undefined,
  columns: undefined,
  options: undefined,
  max: undefined,
  minLabel: undefined,
  maxLabel: undefined,
  placeholder: undefined,
}

export function changeFieldType(field: FormField, type: FieldType): FormField {
  const hasOptions = HAS_OPTIONS.includes(type)
  const isNotice = type === 'aviso'
  return {
    ...field,
    ...TYPE_SETTINGS,
    type,
    ...(hasOptions && {
      options: field.options ?? [
        { group: 'Opções', items: [newOption('Opção 1')] },
      ],
    }),
    ...(type === 'itens' && {
      itemName: 'Item',
      columns: field.columns ?? [newColumn([])],
    }),
    required: isNotice ? undefined : (field.required ?? false),
    role:
      isNotice || (field.role && TIME_ROLES.includes(field.role))
        ? undefined
        : field.role,
  }
}

export function addStep(definition: FormDefinition, afterIndex: number) {
  const step: FormStep = { title: '', description: '', fields: [] }
  return addField(
    {
      ...definition,
      steps: definition.steps.toSpliced(afterIndex + 1, 0, step),
    },
    { stepIndex: afterIndex + 1 },
  )
}

export const updateStep = (
  definition: FormDefinition,
  index: number,
  changes: Partial<FormStep>,
) =>
  mapSteps(definition, (step, position) =>
    position === index ? { ...step, ...changes } : step,
  )

export const moveStep = (
  definition: FormDefinition,
  index: number,
  offset: number,
) => ({ ...definition, steps: move(definition.steps, index, offset) })
export const canRemoveStep = (definition: FormDefinition, index: number) =>
  definition.steps.length > 1 && !definition.steps[index].fields.some(isFixed)
export const removeStep = (definition: FormDefinition, index: number) => ({
  ...definition,
  steps: removeAt(definition.steps, index),
})

export function mergeStepWithPrevious(
  definition: FormDefinition,
  index: number,
) {
  const { fields } = definition.steps[index]
  const merged = mapSteps(definition, (step, position) =>
    position === index - 1
      ? { ...step, fields: [...step.fields, ...fields] }
      : step,
  )
  return removeStep(merged, index)
}

function describe({ path, message }: ZodError['issues'][number]) {
  const stepIndex = path.indexOf('steps')
  if (stepIndex < 0 || path[stepIndex + 1] === undefined) return message
  const fieldIndex = path.indexOf('fields')
  const field =
    fieldIndex > 0 && path[fieldIndex + 1] !== undefined
      ? `, pergunta ${Number(path[fieldIndex + 1]) + 1}`
      : ''
  return `Etapa ${Number(path[stepIndex + 1]) + 1}${field}: ${message}`
}

export function getFormProblems(form: ReservationForm) {
  const result = formSchema.safeParse(form)
  return result.success ? [] : [...new Set(result.error.issues.map(describe))]
}
