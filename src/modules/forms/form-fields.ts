import type {
  FormDefinition,
  FormField,
} from '@/schemas/form-definition.schema'
import type { FieldRole } from '@/constants/form-options.constants'

export const getFields = (definition: Pick<FormDefinition, 'etapas'>) =>
  definition.etapas.flatMap(({ campos }) => campos)

export const getOptions = (item: Pick<FormField, 'opcoes'>) =>
  (item.opcoes ?? []).flatMap(({ itens }) => itens)

export const findFieldByRole = (
  definition: Pick<FormDefinition, 'etapas'>,
  role: FieldRole,
) => getFields(definition).find(({ papel }) => papel === role)

export const findFileField = (definition: Pick<FormDefinition, 'etapas'>) =>
  getFields(definition).find(({ tipo }) => tipo === 'arquivo')
