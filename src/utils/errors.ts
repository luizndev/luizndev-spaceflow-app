import type { FieldErrors } from './field-errors'

export const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

export const getErrorFields = (error: unknown): FieldErrors =>
  error instanceof Error && 'fields' in error
    ? ((error.fields as FieldErrors | undefined) ?? {})
    : {}
