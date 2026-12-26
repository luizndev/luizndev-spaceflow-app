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
import {
  findFieldByRole,
  getFields,
  getOptions,
} from '@/modules/forms/form-fields'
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
  definition,
}: Pick<ReservationForm, 'id' | 'definition'>) {
  const form = useReservationForm({
    initialValues: getInitialValues(definition),
    createSchema: (today) => createAnswersSchema(definition, today),
    sendReservation: (values, key) => createReservation(id, values, key),
    onRejected: () => refresh(),
  })
  const { values, setValues } = form
  const selectedDate = getText(values.date)
  const { busyRooms, refresh } = useBusyRooms(id, selectedDate)
  const fields = getFields(definition)
  const [visited, setVisited] = useState<string[]>([])
  const room = fields.find((field) => field.id === 'room')

  function keepsRoom(date: string) {
    if (room?.type !== 'laboratorio') return true
    return (
      definition.lock === 'nenhum' &&
      getAvailableGroups(room, date).some(({ items }) =>
        items.some(({ value }) => value === values.room),
      )
    )
  }

  const losesRoom = (name: string) =>
    name === 'shift' && definition.lock === 'turno'

  function setValue(name: string, value: FieldValue) {
    const next: FormValues = { ...values, [name]: value }
    const rules = {
      today: getToday(),
      minimumDays: getMinimumDays(definition, next),
    }
    const losesDate =
      name !== 'date' &&
      selectedDate !== '' &&
      !isBookableDate(selectedDate, rules)
    const date = losesDate ? '' : getText(next.date)

    setValues({
      [name]: value,
      date: date,
      ...((losesRoom(name) || (date !== selectedDate && !keepsRoom(date))) && {
        room: '',
      }),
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

  const shiftField = findFieldByRole(definition, 'periodo')
  const shift =
    shiftField &&
    getOptions(shiftField).find(({ value }) => value === values[shiftField.id])
      ?.shift
  return {
    ...form,
    setValue,
    getError,
    visit: (name: string) => {
      if (!visited.includes(name)) setVisited([...visited, name])
    },
    busyRooms,
    shift,
    minimumDays: getMinimumDays(definition, values),
  }
}

export type DynamicFormState = ReturnType<typeof useDynamicForm>
