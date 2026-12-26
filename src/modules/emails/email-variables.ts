import {
  EMAIL_VARIABLES,
  type EmailTrigger,
  getTrigger,
  PERSON_VARIABLES,
} from '@/constants/email-triggers.constants'
import type { ReservationForm } from '@/schemas/form-definition.schema'
import { getFields } from '@/modules/forms/form-fields'
import { isKeyOf } from '@/utils/object'
import { fillPlaceholders } from '@/utils/placeholders'

const ANSWER_KEY = /^answers\.\w+$/
const FIXED_FIELDS = ['date', 'room', 'shift']

export type EmailValues = Record<string, string>
export interface EmailAnswer {
  label: string
  value: string
}

export interface VariableOption {
  key: string
  label: string
}
export interface VariableGroup {
  label: string
  variables: VariableOption[]
}

export const toAnswerKey = (fieldId: string) => `answers.${fieldId}`

export function isVariableOf(trigger: EmailTrigger, key: string) {
  const { variables, hasReservation } = getTrigger(trigger)
  const known: readonly string[] = [...PERSON_VARIABLES, ...variables]
  return known.includes(key) || (hasReservation && ANSWER_KEY.test(key))
}

const toOption = (key: keyof typeof EMAIL_VARIABLES): VariableOption => ({
  key,
  label: EMAIL_VARIABLES[key].label,
})

export type TemplateForm = Pick<ReservationForm, 'id' | 'name' | 'definition'>

export function getVariableGroups(
  trigger: EmailTrigger,
  forms: TemplateForm[] = [],
): VariableGroup[] {
  const { variables, hasReservation } = getTrigger(trigger)
  const answers = hasReservation
    ? forms.map(({ name, definition }) => ({
        label: `Respostas: ${name}`,
        variables: getFields(definition)
          .filter(({ id }) => !FIXED_FIELDS.includes(id))
          .map(({ id, label }) => ({ key: toAnswerKey(id), label })),
      }))
    : []
  return [
    { label: 'Pessoa que recebe', variables: PERSON_VARIABLES.map(toOption) },
    {
      label: hasReservation ? 'Reserva' : 'Acontecimento',
      variables: variables.map(toOption),
    },
    ...answers,
  ].filter((group) => group.variables.length > 0)
}

export function getVariableLabel(key: string, groups: VariableGroup[] = []) {
  if (isKeyOf(EMAIL_VARIABLES, key)) return EMAIL_VARIABLES[key].label
  const option = groups
    .flatMap(({ variables }) => variables)
    .find((variable) => variable.key === key)
  return option?.label ?? key.replace(/^answers\./, '')
}

export const SAMPLE_ANSWERS: EmailAnswer[] = [
  { label: 'Modalidade', value: 'Presencial' },
  { label: 'Participantes', value: '30' },
  { label: 'Software', value: 'Office, AutoCAD' },
]

export const SAMPLE_VALUES: EmailValues = Object.fromEntries(
  Object.entries(EMAIL_VARIABLES).map(([key, { sample }]) => [key, sample]),
)

export const getSampleValues = (groups: VariableGroup[]): EmailValues => ({
  ...Object.fromEntries(
    groups
      .flatMap(({ variables }) => variables)
      .map(({ key, label }) => [key, `[${label}]`]),
  ),
  ...SAMPLE_VALUES,
})

export const fillEmailText = (text: string, values: EmailValues) =>
  fillPlaceholders(text, (key) => values[key] ?? '')
