import { z } from 'zod'
import { getFileError } from '@/modules/files/attachments'
import { getDateError } from '@/modules/reservations/reservation-dates'
import type { FormDefinition, FormField } from './form-definition.schema'
import {
  getAvailableGroups,
  getMinimumDays,
  getScaleSize,
  getVisibleFields,
} from '@/modules/forms/form-answers'
import { findFieldByRole, getOptions } from '@/modules/forms/form-fields'
import type { FieldRole, FieldType } from '@/constants/form-options.constants'

const MAX_TEXT_LENGTH = 500

const MAX_PARAGRAPH_LENGTH = 2000

const DEFAULT_MAX_NUMBER = 1000

export interface ValidAnswers {
  date: string
  room: string
  [fieldId: string]: string | string[] | File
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
  if (type === 'caixas')
    return Array.isArray(value)
      ? [...new Set(value.filter((item) => typeof item === 'string'))]
      : []
  return ['string', 'number'].includes(typeof value) ? String(value).trim() : ''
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
    const values: Record<string, string | string[] | File> = {}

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
