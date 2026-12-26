import { getFields, getOptions } from '@/modules/forms/form-fields'
import type { FormDefinition } from '@/schemas/form-definition.schema'

export const getRoomPhoto = (
  definition: Pick<FormDefinition, 'steps' | 'image'>,
  room: string,
) =>
  getFields(definition)
    .filter(({ id }) => id === 'room')
    .flatMap(getOptions)
    .find(({ value, label }) => value === room || label === room)?.image ??
  definition.image
