import { useState } from 'react'
import { createAnswersSchema } from '@/schemas/form-answers.schema'
import {
  type FieldValue,
  type FormValues,
  getAvailableGroups,
  getInitialValues,
  getMinimumDays,
} from '@/modules/forms/form-answers'
import { type ReservationForm } from '@/schemas/form-definition.schema'
import { getFields } from '@/modules/forms/form-fields'
import {
  getToday,
  isBookableDate,
} from '@/modules/reservations/reservation-dates'
import { createReservation } from '@/services/reservation.service'
import { useBusyRooms } from './use-busy-rooms'
import { useReservationForm } from './use-reservation-form'

const getText = (value: FieldValue | undefined) =>
  typeof value === 'string' ? value : ''

export function useDynamicForm({
  id,
  definicao,
}: Pick<ReservationForm, 'id' | 'definicao'>) {
  const form = useReservationForm({
    initialValues: getInitialValues(definicao),
    createSchema: (today) => createAnswersSchema(definicao, today),
    sendReservation: (values, key) => createReservation(id, values, key),
    onRejected: () => refresh(),
  })
  const { values, setValues } = form
  const selectedDate = getText(values.data)
  const { busyRooms, refresh } = useBusyRooms(id, selectedDate)
  const fields = getFields(definicao)
  const [visited, setVisited] = useState<string[]>([])
  const room = fields.find((field) => field.id === 'ambiente')

  function keepsRoom(date: string) {
    if (room?.tipo !== 'laboratorio') return true
    return (
      definicao.bloqueio === 'nenhum' &&
      getAvailableGroups(room, date).some(({ itens }) =>
        itens.some(({ valor }) => valor === values.ambiente),
      )
    )
  }

  function setValue(name: string, value: FieldValue) {
    const next: FormValues = { ...values, [name]: value }
    const rules = {
      today: getToday(),
      minimumDays: getMinimumDays(definicao, next),
    }
    const losesDate =
      name !== 'data' &&
      selectedDate !== '' &&
      !isBookableDate(selectedDate, rules)
    const date = losesDate ? '' : getText(next.data)

    setValues({
      [name]: value,
      data: date,
      ...(date !== selectedDate && !keepsRoom(date) && { ambiente: '' }),
    })
  }

  function getError(name: string) {
    const value = values[name]
    const isFilled = Array.isArray(value) ? value.length > 0 : Boolean(value)
    return (
      form.errors[name] ??
      (isFilled && visited.includes(name) ? form.pending[name] : undefined)
    )
  }

  const periodField = fields.find(({ papel }) => papel === 'periodo')
  return {
    ...form,
    setValue,
    getError,
    visit: (name: string) => {
      if (!visited.includes(name)) setVisited([...visited, name])
    },
    busyRooms,
    period: periodField && getText(values[periodField.id]),
    minimumDays: getMinimumDays(definicao, values),
  }
}

export type DynamicFormState = ReturnType<typeof useDynamicForm>
