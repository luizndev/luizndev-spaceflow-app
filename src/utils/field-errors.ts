import type { ZodSafeParseResult } from 'zod'

export type FieldErrors = Record<string, string | undefined>

export function getFieldErrors(
  result: ZodSafeParseResult<unknown>,
): FieldErrors {
  if (result.success) return {}

  return result.error.issues.reduce<FieldErrors>(
    (errors, { path, message }) => {
      const field = String(path[0] ?? 'form')
      return { ...errors, [field]: errors[field] ?? message }
    },
    {},
  )
}
