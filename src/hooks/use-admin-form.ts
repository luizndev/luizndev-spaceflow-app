import type { KeyOf, KeysOfType } from '@/utils/object'
import { getErrorMessage } from '@/utils/errors'
import type { ChangeEvent } from 'react'
import type { ZodType } from 'zod'
import { useNavigation } from './use-navigation'
import { toast } from 'sonner'
import { useValidatedForm } from './use-validated-form'

interface AdminFormOptions<Values> {
  initialValues: Values
  schema: ZodType
  save: (values: Values) => Promise<unknown>
  successMessage: string
  onSaved?: () => void
}

export function useAdminForm<Values extends object>({
  initialValues,
  schema,
  save,
  successMessage,
  onSaved,
}: AdminFormOptions<Values>) {
  const navigation = useNavigation()
  const form = useValidatedForm({
    initialValues,
    getSchema: () => schema,
    onSubmit: async (values) => {
      await save(values)
      toast.success(successMessage)
      navigation.refresh()
      onSaved?.()
    },
    onInvalid: (errors) => toast.error(Object.values(errors)[0]),
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const change = <Name extends keyof Values>(name: Name, value: Values[Name]) =>
    form.setValues({ [name]: value } as unknown as Partial<Values>)

  const bind = <Name extends KeyOf<Values>>(name: Name) => ({
    id: name,
    value: form.values[name],
    error: form.errors[name],
    onChange: (value: Values[Name]) => change(name, value),
  })
  const bindInput = <Name extends KeysOfType<Values, string>>(name: Name) => ({
    ...bind(name),
    value: form.values[name] as string,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      change(name, event.target.value as Values[Name]),
  })
  const bindSwitch = <Name extends KeysOfType<Values, boolean>>(
    name: Name,
  ) => ({
    id: name,
    checked: form.values[name] as boolean,
    onChange: (checked: boolean) => change(name, checked as Values[Name]),
  })

  return { ...form, bind, bindInput, bindSwitch }
}
