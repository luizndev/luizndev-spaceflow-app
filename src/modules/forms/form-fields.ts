import type {
  FormDefinition,
  FormField,
} from '@/schemas/form-definition.schema'
import type { FieldRole } from '@/constants/form-options.constants'

export const getFields = (definition: Pick<FormDefinition, 'steps'>) =>
  definition.steps.flatMap(({ fields }) => fields)

export const getOptions = (item: Pick<FormField, 'options'>) =>
  (item.options ?? []).flatMap(({ items }) => items)

export const findFieldByRole = (
  definition: Pick<FormDefinition, 'steps'>,
  role: FieldRole,
) => getFields(definition).find(({ role: fieldRole }) => fieldRole === role)

export const findFileField = (definition: Pick<FormDefinition, 'steps'>) =>
  getFields(definition).find(({ type }) => type === 'arquivo')
