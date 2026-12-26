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

export const isInput = ({ type }: FormField) => type !== 'aviso'

export const isChosen = (value: unknown, option: string) =>
  Array.isArray(value) ? value.includes(option) : value === option

export const getScaleSize = ({ max = DEFAULT_SCALE }: Pick<FormField, 'max'>) =>
  max

export function isVisible(
  field: FormField,
  definition: FormDefinition,
  values: Values,
): boolean {
  if (!field.showWhen) return true
  const { field: sourceId, value } = field.showWhen
  const source = getFields(definition).find(({ id }) => id === sourceId)
  return (
    source !== undefined &&
    isChosen(values[sourceId], value) &&
    isVisible(source, definition, values)
  )
}

export const getVisibleFields = (definition: FormDefinition, values: Values) =>
  getFields(definition).filter(
    (field) => isInput(field) && isVisible(field, definition, values),
  )

export function getMinimumDays(definition: FormDefinition, values: Values) {
  const chosen = getVisibleFields(definition, values).flatMap((field) =>
    getOptions(field).filter(({ value }) => isChosen(values[field.id], value)),
  )
  return Math.max(
    definition.leadDays,
    ...chosen.map(({ leadDays = 0 }) => leadDays),
  )
}

export function getAvailableGroups(
  field: Pick<FormField, 'options'>,
  date?: string,
): OptionGroup[] {
  const weekday = date ? getWeekday(date) : null
  return (field.options ?? [])
    .map(({ group, items }) => ({
      group,
      items: items.filter(
        ({ unavailableDays = [] }) =>
          weekday === null || !unavailableDays.includes(weekday),
      ),
    }))
    .filter(({ items }) => items.length > 0)
}

export const EMPTY_VALUES: Partial<Record<FieldType, FieldValue>> = {
  arquivo: null,
  caixas: [],
}

export const getInitialValues = (definition: FormDefinition): FormValues =>
  Object.fromEntries([
    ...getFields(definition)
      .filter(isInput)
      .map(({ id, type }): [string, FieldValue] => [
        id,
        EMPTY_VALUES[type] === undefined ? '' : EMPTY_VALUES[type],
      ]),
    ['terms', false],
  ])

export function getAnswerText(
  field: FormField,
  value: string | string[] | File,
) {
  const getLabel = (chosen: string) =>
    getOptions(field).find(({ value }) => value === chosen)?.label ?? chosen
  if (value instanceof File) return value.name
  if (Array.isArray(value)) return value.map(getLabel).join(', ')
  if (field.type === 'dia') return formatData(value)
  if (HAS_SCALE.includes(field.type))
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
    .filter(({ id }) => !['date', 'room'].includes(id))
    .flatMap((field) => {
      const value = values[field.id]
      if (!hasAnswer(value)) return []
      const { id, label, role } = field
      const shift = getOptions(field).find(
        ({ value: optionValue }) => optionValue === value,
      )?.shift
      return [
        {
          id,
          label,
          value: getAnswerText(field, value),
          ...(role && { role }),
          ...(shift && { shift }),
        },
      ]
    })
}
