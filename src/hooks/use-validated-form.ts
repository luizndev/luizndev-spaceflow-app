import { getErrorFields } from '@/lib/errors'
import { type FormEvent, useState } from 'react'
import type { ZodType } from 'zod'
import {
  type FieldErrors,
  getFieldErrors,
} from '@/domain/validation/field-errors'

interface ValidatedFormOptions<Values> {
  initialValues: Values
  getSchema: () => ZodType
  onSubmit: (values: Values) => Promise<void>
  onInvalid: (errors: FieldErrors) => void
  onError: (error: unknown) => void
}

export function useValidatedForm<Values extends object>({
  initialValues,
  getSchema,
  onSubmit,
  onInvalid,
  onError,
}: ValidatedFormOptions<Values>) {
  const [values, setAllValues] = useState(initialValues)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isLoading, setIsLoading] = useState(false)

  const setValues = (changes: Partial<Values>) =>
    setAllValues((current) => ({ ...current, ...changes }))

  const findErrors = () => getFieldErrors(getSchema().safeParse(values))

  const pending = findErrors()
  const areValid = (...fields: string[]) =>
    fields.every((field) => !pending[field])

  function validate(laterFields: string[] = []) {
    const fieldErrors = findErrors()
    laterFields.forEach((field) => delete fieldErrors[field])
    setErrors(fieldErrors)

    const isValid = Object.keys(fieldErrors).length === 0
    if (!isValid) onInvalid(fieldErrors)
    return isValid
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isLoading || !validate()) return

    setIsLoading(true)
    try {
      await onSubmit(values)
    } catch (error) {
      setErrors(getErrorFields(error))
      onError(error)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    values,
    errors,
    pending,
    isLoading,
    setValues,
    areValid,
    validate,
    handleSubmit,
  }
}
