import { z } from 'zod'
import { getFileError } from '@/modules/files/attachments'
import { getDateError } from '@/modules/reservations/reservation-dates'
import type {
  FormDefinition,
  FormField,
  ItemColumn,
} from './form-definition.schema'
import {
  createItem,
  getAvailableGroups,
  getMinimumDays,
  getScaleSize,
  getVisibleFields,
  type ItemValue,
} from '@/modules/forms/form-answers'
import { findFieldByRole, getOptions } from '@/modules/forms/form-fields'
import {
  type FieldRole,
  type FieldType,
  HAS_MANY_ANSWERS,
  MAX_ITEMS,
} from '@/constants/form-options.constants'

const MAX_TEXT_LENGTH = 500

const MAX_PARAGRAPH_LENGTH = 2000

const DEFAULT_MAX_NUMBER = 1000

const MAX_LINK_LENGTH = 2000

export interface ValidAnswers {
  date: string
  room: string
  [fieldId: string]: string | string[] | ItemValue[] | File
}

interface DateContext {
  date: string
  dateError: string | null
  isDateValid: boolean
}

type Check = (
  value: string,
  field: FormField,
  context: DateContext,
) => string | null

const checkLength =
  (max: number): Check =>
  (value) =>
    value.length > max ? `Use até ${max} caracteres` : null

const checkOption = (value: string, field: FormField) =>
  getOptions(field).some(({ value: optionValue }) => optionValue === value)
    ? null
    : 'Selecione uma opção'

const checkScale = (value: string, field: FormField) =>
  /^\d+$/.test(value) &&
  Number(value) >= 1 &&
  Number(value) <= getScaleSize(field)
    ? null
    : 'Escolha uma nota'

function isRealDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`)
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value)
  )
}

const CHECKS: Partial<Record<FieldType, Check>> = {
  texto: checkLength(MAX_TEXT_LENGTH),
  paragrafo: checkLength(MAX_PARAGRAPH_LENGTH),
  numero(value, { max = DEFAULT_MAX_NUMBER }) {
    if (!/^\d+$/.test(value) || Number(value) < 1)
      return 'Informe um número inteiro maior que zero'
    return Number(value) > max ? `O máximo é ${max}` : null
  },
  selecao: checkOption,
  turno: checkOption,
  escolha: checkOption,
  escala: checkScale,
  classificacao: checkScale,
  dia: (value) => (isRealDate(value) ? null : 'Informe uma data'),
  horario: (value) =>
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? null : 'Informe um horário',
  laboratorio(value, field, { date, isDateValid }) {
    if (checkOption(value, field)) return 'Selecione uma opção'
    const isOpen = getAvailableGroups(field, date).some(({ items }) =>
      items.some(({ value: optionValue }) => optionValue === value),
    )
    return isDateValid && !isOpen ? 'Espaço indisponível nesse dia' : null
  },
  data: (_value, _field, { dateError }) => dateError,
}

function cleanValue({ type }: FormField, value: unknown): string | string[] {
  if (HAS_MANY_ANSWERS.includes(type))
    return Array.isArray(value)
      ? [...new Set(value.filter((item) => typeof item === 'string'))]
      : []
  return ['string', 'number'].includes(typeof value) ? String(value).trim() : ''
}

const BARE_ADDRESS = /^[\w-]+(\.[\w-]+)+([/?#:]|$)/

const toLink = (value: string) =>
  BARE_ADDRESS.test(value) ? `https://${value}` : value

const isLink = (value: string) =>
  z
    .url({ protocol: /^https?$/, hostname: z.regexes.domain })
    .safeParse(toLink(value)).success

const COLUMN_CHECKS: Record<
  ItemColumn['type'],
  (value: string, column: ItemColumn) => string | null
> = {
  texto: (value) =>
    value.length > MAX_TEXT_LENGTH
      ? `use até ${MAX_TEXT_LENGTH} caracteres`
      : null,
  link: (value) =>
    value.length <= MAX_LINK_LENGTH && isLink(value)
      ? null
      : 'use um link válido, como https://site.com',
  selecao: (value, { choices = [] }) =>
    choices.includes(value) ? null : 'escolha uma opção',
}

export const getColumnError = (column: ItemColumn, value: string) =>
  value ? COLUMN_CHECKS[column.type](value, column) : 'preencha'

function cleanItems({ columns = [] }: FormField, value: unknown): ItemValue[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item) => typeof item === 'object' && item !== null)
    .map((item: Record<string, unknown>) => ({
      ...createItem({ columns }),
      ...Object.fromEntries(
        columns
          .filter(({ id }) => typeof item[id] === 'string')
          .map(({ id, type }) => {
            const cell = String(item[id]).trim()
            return [id, type === 'link' ? toLink(cell) : cell]
          }),
      ),
    }))
}

function checkItems({ columns = [], itemName }: FormField, items: ItemValue[]) {
  if (items.length > MAX_ITEMS) return `Use até ${MAX_ITEMS} itens`
  for (const [index, item] of items.entries())
    for (const column of columns) {
      const error = getColumnError(column, item[column.id])
      if (error)
        return `${itemName || 'Item'} ${index + 1}, ${column.label}: ${error}`
    }
  return null
}

const checkValue = (
  value: string | string[],
  field: FormField,
  context: DateContext,
) =>
  Array.isArray(value)
    ? (value.map((item) => checkOption(item, field)).find(Boolean) ?? null)
    : (CHECKS[field.type]?.(value, field, context) ?? null)

export function createAnswersSchema(definition: FormDefinition, today: string) {
  return z.record(z.string(), z.unknown()).transform((input, context) => {
    const reject = (id: string, message: string) =>
      context.addIssue({ code: 'custom', path: [id], message })
    const date = typeof input.date === 'string' ? input.date : ''
    const dateError = getDateError(date, {
      today,
      minimumDays: getMinimumDays(definition, input),
    })
    const values: Record<string, ValidAnswers[string]> = {}

    getVisibleFields(definition, input).forEach((field) => {
      const { id, type, required } = field
      if (type === 'arquivo') {
        const file = input[id]
        if (!file && !required) return
        const error = getFileError(file)
        if (error) reject(id, error)
        else values[id] = file as File
        return
      }

      if (type === 'itens') {
        const items = cleanItems(field, input[id])
        const error =
          items.length === 0
            ? required && 'Adicione pelo menos um item'
            : checkItems(field, items)
        if (error) reject(id, error)
        else values[id] = items
        return
      }

      const value = cleanValue(field, input[id])
      const isEmpty = value.length === 0 && type !== 'data'
      const error = isEmpty
        ? required && 'Campo obrigatório'
        : checkValue(value, field, { date, dateError, isDateValid: !dateError })
      if (error) reject(id, error)
      else values[id] = value
    })

    const readTime = (role: FieldRole) => {
      const id = findFieldByRole(definition, role)?.id ?? ''
      return { id, time: values[id] }
    }
    const start = readTime('inicio')
    const end = readTime('fim')
    if (start.time && end.time && end.time <= start.time)
      reject(end.id, 'O fim precisa ser depois do início')

    if (input.terms !== true) reject('terms', 'É preciso aceitar os termos')
    return values as ValidAnswers
  })
}
