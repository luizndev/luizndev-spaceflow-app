import type { ZodType } from 'zod'
import { getFieldErrors } from '@/domain/validation/field-errors'
import { ValidationError } from '@/server/errors/app-error'

export function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input)
  if (!result.success) throw new ValidationError(getFieldErrors(result))
  return result.data
}
