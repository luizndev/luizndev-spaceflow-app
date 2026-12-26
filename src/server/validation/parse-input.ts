import type { ZodType } from 'zod'
import { idSchema } from '@/schemas/id.schema'
import { getFieldErrors } from '@/utils/field-errors'
import { ValidationError } from '@/server/errors/app-error'

export function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input)
  if (!result.success) throw new ValidationError(getFieldErrors(result))
  return result.data
}

export const readId = (id: unknown) => parseInput(idSchema, id)
