import type { ZodError } from 'zod'
import {
  type FieldOption,
  type FormDefinition,
  type FormField,
  formSchema,
  type FormStep,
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
  id: 'data',
  tipo: 'data',
  rotulo: 'Data da reserva',
  obrigatorio: true,
}
const SHIFT_FIELD: FormField = {
  id: 'turno',
  tipo: 'turno',
  rotulo: 'Turno',
  papel: 'periodo',
  obrigatorio: true,
}
const ROOM_FIELD: FormField = {
  id: 'ambiente',
  tipo: 'texto',
  rotulo: 'Ambiente',
  obrigatorio: true,
}

export const NEW_FORM: ReservationForm = {
  id: '',
  nome: '',
  descricao: '',
  ordem: 10,
  ativo: false,
  definicao: {
    prefixo: '',
    cor: 'verde',
    imagem: 'sala',
    antecedenciaDias: 7,
    bloqueio: 'nenhum',
    forumPorEmail: false,
    termos: 'Li e aceito os termos de uso.',
    etapas: [
      {
        titulo: 'Sobre a reserva',
        descricao: '',
        campos: [DATE_FIELD, SHIFT_FIELD, ROOM_FIELD],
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
  const [first = 'campo', ...others] = toWords(text)
  const base =
    `${/^\d/.test(first) ? 'campo' : ''}${first}${others.map((word) => word[0].toUpperCase() + word.slice(1)).join('')}`.slice(
      0,
      36,
    )
  let id = base
  for (let suffix = 2; usedIds.includes(id); suffix += 1)
    id = `${base}${suffix}`
  return id
}

const NEW_FIELD_ID = /^campo\d*$/

export function nameNewFields(definicao: FormDefinition): FormDefinition {
  const usedIds = getFields(definicao).map(({ id }) => id)
  const names: Record<string, string> = {}
  getFields(definicao)
    .filter(({ id, rotulo }) => NEW_FIELD_ID.test(id) && rotulo.trim())
    .forEach(({ id, rotulo }) => {
      const name = toFieldId(rotulo, usedIds)
      names[id] = name
      usedIds.push(name)
    })

  const rename = ({ mostrarQuando, ...field }: FormField): FormField => ({
    ...field,
    id: names[field.id] ?? field.id,
    ...(mostrarQuando && {
      mostrarQuando: {
        ...mostrarQuando,
        campo: names[mostrarQuando.campo] ?? mostrarQuando.campo,
      },
    }),
  })
  return {
    ...definicao,
    etapas: definicao.etapas.map((step) => ({
      ...step,
      campos: step.campos.map(rename),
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

const newOption = (rotulo: string): FieldOption => ({ valor: rotulo, rotulo })

function getFreeName(prefix: string, names: string[]) {
  let number = 1
  while (names.includes(`${prefix} ${number}`)) number += 1
  return `${prefix} ${number}`
}

const getNames = (groups: OptionGroup[]) =>
  groups.flatMap(({ itens }) => itens.map(({ rotulo }) => rotulo))
const updateGroup = (
  groups: OptionGroup[],
  index: number,
  itens: FieldOption[],
) => replaceAt(groups, index, { ...groups[index], itens })

export const addOption = (groups: OptionGroup[], groupIndex: number) =>
  updateGroup(groups, groupIndex, [
    ...groups[groupIndex].itens,
    newOption(getFreeName('Opção', getNames(groups))),
  ])

export const addOptionGroup = (groups: OptionGroup[]): OptionGroup[] => [
  ...groups,
  {
    grupo: getFreeName(
      'Grupo',
      groups.map(({ grupo }) => grupo),
    ),
    itens: [newOption(getFreeName('Opção', getNames(groups)))],
  },
]

export function updateOption(
  groups: OptionGroup[],
  groupIndex: number,
  index: number,
  changes: Partial<FieldOption>,
) {
  const option = groups[groupIndex].itens[index]
  const followsName = option.valor === option.rotulo
  const next = {
    ...option,
    ...changes,
    ...(changes.rotulo !== undefined &&
      followsName && { valor: changes.rotulo }),
  }
  return updateGroup(
    groups,
    groupIndex,
    replaceAt(groups[groupIndex].itens, index, next),
  )
}

export function removeOption(
  groups: OptionGroup[],
  groupIndex: number,
  index: number,
) {
  const itens = removeAt(groups[groupIndex].itens, index)
  return itens.length > 0
    ? updateGroup(groups, groupIndex, itens)
    : removeAt(groups, groupIndex)
}

export function pasteOptions(
  groups: OptionGroup[],
  groupIndex: number,
  index: number,
  lines: string[],
) {
  const [first = '', ...others] = lines
  const renamed = updateOption(groups, groupIndex, index, { rotulo: first })
  const { itens } = renamed[groupIndex]
  return updateGroup(renamed, groupIndex, [
    ...itens.slice(0, index + 1),
    ...others.map(newOption),
    ...itens.slice(index + 1),
  ])
}

export const FIXED_FIELDS = ['data', 'turno', 'ambiente']
const isFixed = ({ id }: FormField) => FIXED_FIELDS.includes(id)

const mapSteps = (
  definicao: FormDefinition,
  change: (step: FormStep, index: number) => FormStep,
): FormDefinition => ({ ...definicao, etapas: definicao.etapas.map(change) })
const mapFields = (
  definicao: FormDefinition,
  change: (campos: FormField[]) => FormField[],
) => mapSteps(definicao, (step) => ({ ...step, campos: change(step.campos) }))
const createId = (definicao: FormDefinition) =>
  toFieldId(
    'campo',
    getFields(definicao).map(({ id }) => id),
  )

export const updateField = (
  definicao: FormDefinition,
  id: string,
  changes: Partial<FormField>,
) =>
  mapFields(definicao, (campos) =>
    campos.map((field) => (field.id === id ? { ...field, ...changes } : field)),
  )

export const removeField = (definicao: FormDefinition, id: string) =>
  mapFields(definicao, (campos) => campos.filter((field) => field.id !== id))

const insertNextTo = (
  definicao: FormDefinition,
  targetId: string,
  field: FormField,
  offset: number,
) =>
  mapFields(definicao, (campos) => {
    const index = campos.findIndex(({ id }) => id === targetId)
    return index < 0 ? campos : campos.toSpliced(index + offset, 0, field)
  })

const appendField = (
  definicao: FormDefinition,
  stepIndex: number,
  field: FormField,
) =>
  mapSteps(definicao, (step, index) =>
    index === stepIndex ? { ...step, campos: [...step.campos, field] } : step,
  )

export type FieldPosition =
  | { fieldId: string; stepIndex?: undefined }
  | { stepIndex: number; fieldId?: undefined }

export interface InsertedField {
  id: string
  definicao: FormDefinition
}

export function addField(
  definicao: FormDefinition,
  after: FieldPosition,
  tipo: FieldType = 'texto',
): InsertedField {
  const field: FormField = {
    id: createId(definicao),
    tipo,
    rotulo: '',
    ...(tipo !== 'aviso' && { obrigatorio: false }),
    largura: 'inteira',
  }
  return {
    id: field.id,
    definicao:
      after.fieldId !== undefined
        ? insertNextTo(definicao, after.fieldId, field, 1)
        : appendField(definicao, after.stepIndex, field),
  }
}

export function duplicateField(
  definicao: FormDefinition,
  id: string,
): InsertedField | null {
  const original = getFields(definicao).find((field) => field.id === id)
  if (!original) return null
  const copy = { ...original, id: createId(definicao) }
  return { id: copy.id, definicao: insertNextTo(definicao, id, copy, 1) }
}

const STEP_TARGET = 'etapa:'
export const getStepTarget = (index: number) => `${STEP_TARGET}${index}`

export function moveField(
  definicao: FormDefinition,
  id: string,
  targetId: string,
) {
  if (id === targetId) return definicao
  const ids = getFields(definicao).map((field) => field.id)
  const field = getFields(definicao)[ids.indexOf(id)]
  if (!field) return definicao
  const others = removeField(definicao, id)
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

const TYPE_SETTINGS = {
  opcoes: undefined,
  maximo: undefined,
  rotuloMinimo: undefined,
  rotuloMaximo: undefined,
  placeholder: undefined,
}

export function changeFieldType(field: FormField, tipo: FieldType): FormField {
  const hasOptions = HAS_OPTIONS.includes(tipo)
  const isNotice = tipo === 'aviso'
  return {
    ...field,
    ...TYPE_SETTINGS,
    tipo,
    ...(hasOptions && {
      opcoes: field.opcoes ?? [
        { grupo: 'Opções', itens: [newOption('Opção 1')] },
      ],
    }),
    obrigatorio: isNotice ? undefined : (field.obrigatorio ?? false),
    papel:
      isNotice || (field.papel && TIME_ROLES.includes(field.papel))
        ? undefined
        : field.papel,
  }
}

export function addStep(definicao: FormDefinition, afterIndex: number) {
  const step: FormStep = { titulo: '', descricao: '', campos: [] }
  return addField(
    {
      ...definicao,
      etapas: definicao.etapas.toSpliced(afterIndex + 1, 0, step),
    },
    { stepIndex: afterIndex + 1 },
  )
}

export const updateStep = (
  definicao: FormDefinition,
  index: number,
  changes: Partial<FormStep>,
) =>
  mapSteps(definicao, (step, position) =>
    position === index ? { ...step, ...changes } : step,
  )

export const moveStep = (
  definicao: FormDefinition,
  index: number,
  offset: number,
) => ({ ...definicao, etapas: move(definicao.etapas, index, offset) })
export const canRemoveStep = (definicao: FormDefinition, index: number) =>
  definicao.etapas.length > 1 && !definicao.etapas[index].campos.some(isFixed)
export const removeStep = (definicao: FormDefinition, index: number) => ({
  ...definicao,
  etapas: removeAt(definicao.etapas, index),
})

export function mergeStepWithPrevious(
  definicao: FormDefinition,
  index: number,
) {
  const { campos } = definicao.etapas[index]
  const merged = mapSteps(definicao, (step, position) =>
    position === index - 1
      ? { ...step, campos: [...step.campos, ...campos] }
      : step,
  )
  return removeStep(merged, index)
}

function describe({ path, message }: ZodError['issues'][number]) {
  const stepIndex = path.indexOf('etapas')
  if (stepIndex < 0 || path[stepIndex + 1] === undefined) return message
  const fieldIndex = path.indexOf('campos')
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
