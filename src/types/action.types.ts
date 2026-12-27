import type { FieldErrors } from '@/utils/field-errors'

export interface ActionFailure {
  success: false
  message: string
  fields?: FieldErrors
}

export type ActionResult<Data = void> =
  { success: true; data: Data } | ActionFailure
