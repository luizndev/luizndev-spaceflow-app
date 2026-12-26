import type {
  FormDefinition,
  FormField,
  OptionGroup,
} from '@/schemas/form-definition.schema'
import {
  DEFAULT_SCALE,
  HAS_SCALE,
  type FieldType,
} from '@/constants/form-options.constants'
import { getFields, getOptions } from './form-fields'
import { getWeekday } from '@/modules/reservations/reservation-dates'
import { formatData } from '@/utils/format'
import type { Answer } from '@/types/reservation.types'

export type FieldValue = string | string[] | boolean | File | null

export type FormValues = Record<string, FieldValue>

export type Values = Record<string, unknown>

export const isInput = ({ tipo }: FormField) => tipo !== 'aviso'

export const isChosen = (value: unknown, option: string) =>
  Array.isArray(value) ? value.includes(option) : value === option

export const getScaleSize = ({
  maximo = DEFAULT_SCALE,
}: Pick<FormField, 'maximo'>) => maximo

export function isVisible(
  field: FormField,
  definition: FormDefinition,
  values: Values,
): boolean {
  if (!field.mostrarQuando) return true
  const { campo, valor } = field.mostrarQuando
  const source = getFields(definition).find(({ id }) => id === campo)
  return (
    source !== undefined &&
    isChosen(values[campo], valor) &&
    isVisible(source, definition, values)
  )
}

export const getVisibleFields = (definition: FormDefinition, values: Values) =>
  getFields(definition).filter(
    (field) => isInput(field) && isVisible(field, definition, values),
  )

export function getMinimumDays(definition: FormDefinition, values: Values) {
  const chosen = getVisibleFields(definition, values).flatMap((field) =>
    getOptions(field).filter(({ valor }) => isChosen(values[field.id], valor)),
  )
  return Math.max(
    definition.antecedenciaDias,
    ...chosen.map(({ antecedenciaDias = 0 }) => antecedenciaDias),
  )
}

export function getAvailableGroups(
  field: Pick<FormField, 'opcoes'>,
  date?: string,
): OptionGroup[] {
  const weekday = date ? getWeekday(date) : null
  return (field.opcoes ?? [])
    .map(({ grupo, itens }) => ({
      grupo,
      itens: itens.filter(
        ({ diasIndisponiveis = [] }) =>
          weekday === null || !diasIndisponiveis.includes(weekday),
      ),
    }))
    .filter(({ itens }) => itens.length > 0)
}

export const EMPTY_VALUES: Partial<Record<FieldType, FieldValue>> = {
  arquivo: null,
  caixas: [],
}

export const getInitialValues = (definition: FormDefinition): FormValues =>
  Object.fromEntries([
    ...getFields(definition)
      .filter(isInput)
      .map(({ id, tipo }): [string, FieldValue] => [
        id,
        EMPTY_VALUES[tipo] === undefined ? '' : EMPTY_VALUES[tipo],
      ]),
    ['terms', false],
  ])

export function getAnswerText(
  field: FormField,
  value: string | string[] | File,
) {
  const getLabel = (chosen: string) =>
    getOptions(field).find(({ valor }) => valor === chosen)?.rotulo ?? chosen
  if (value instanceof File) return value.name
  if (Array.isArray(value)) return value.map(getLabel).join(', ')
  if (field.tipo === 'dia') return formatData(value)
  if (HAS_SCALE.includes(field.tipo))
    return `${value} de ${getScaleSize(field)}`
  return getLabel(value)
}

export const hasAnswer = (value: unknown): value is string | string[] | File =>
  value instanceof File ||
  ((typeof value === 'string' || Array.isArray(value)) && value.length > 0)

export function buildAnswers(
  definition: FormDefinition,
  values: Values,
): Answer[] {
  return getVisibleFields(definition, values)
    .filter(({ id }) => !['data', 'ambiente'].includes(id))
    .flatMap((field) => {
      const value = values[field.id]
      if (!hasAnswer(value)) return []
      const { id, rotulo, papel } = field
      const turno = getOptions(field).find(
        ({ valor }) => valor === value,
      )?.turno
      return [
        {
          id,
          rotulo,
          valor: getAnswerText(field, value),
          ...(papel && { papel }),
          ...(turno && { turno }),
        },
      ]
    })
}
