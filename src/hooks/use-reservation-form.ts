import type { FormValues } from '@/modules/forms/form-answers'
import { getErrorMessage } from '@/utils/errors'
import { useNavigation } from './use-navigation'
import type { ZodType } from 'zod'
import { type FormEvent, useRef, useState } from 'react'
import { toast } from 'sonner'
import { getToday } from '@/modules/reservations/reservation-dates'
import { useValidatedForm } from './use-validated-form'

const INVALID_FORM_MESSAGE =
  'Preencha ou corrija os campos obrigatórios. Campos com erro estão marcados em vermelho.'

const createKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')

interface Attempt {
  values: FormValues
  key: string
}

interface ReservationFormOptions {
  initialValues: FormValues
  createSchema: (today: string) => ZodType
  sendReservation: (
    values: FormValues,
    key: string,
  ) => Promise<{ token: string }>
  onRejected?: () => void
}

export function useReservationForm({
  initialValues,
  createSchema,
  sendReservation,
  onRejected,
}: ReservationFormOptions) {
  const navigation = useNavigation()
  const [isReviewing, setIsReviewing] = useState(false)
  const [sentToken, setSentToken] = useState<string | null>(null)
  const attempt = useRef<Attempt | null>(null)
  function getAttemptKey(values: FormValues) {
    if (attempt.current?.values !== values)
      attempt.current = { values, key: createKey() }
    return attempt.current.key
  }
  const form = useValidatedForm({
    initialValues,
    getSchema: () => createSchema(getToday()),
    onSubmit: async (values) => {
      const { token } = await sendReservation(values, getAttemptKey(values))
      setSentToken(token)
    },
    onInvalid: () => toast.error(INVALID_FORM_MESSAGE),
    onError: (error) => {
      setIsReviewing(false)
      toast.error(getErrorMessage(error))
      onRejected?.()
    },
  })

  function openReview(event: FormEvent) {
    event.preventDefault()
    if (form.validate(['terms'])) setIsReviewing(true)
  }

  function closeReview() {
    setIsReviewing(false)
    if (sentToken) navigation.push('/solicitacoes')
  }

  return { ...form, isReviewing, sentToken, openReview, closeReview }
}
