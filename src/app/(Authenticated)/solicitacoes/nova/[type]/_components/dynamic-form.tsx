'use client'

import type { SessionUser } from '@/types/user.types'
import { buildAnswers, isVisible } from '@/modules/forms/form-answers'
import {
  type FormDefinition,
  type ReservationForm,
} from '@/schemas/form-definition.schema'
import { getFields, getOptions } from '@/modules/forms/form-fields'
import { getPhotoUrl } from '@/modules/forms/form-photos'
import { useDynamicForm } from '@/hooks/use-dynamic-form'
import { formatData } from '@/utils/format'
import { DynamicField } from './dynamic-field'
import { FormSection } from './form-section'
import { ReservationFormLayout } from './reservation-form-layout'

const getRoom = (definition: FormDefinition, value: string) => {
  const field = getFields(definition).find(({ id }) => id === 'room')
  return {
    label: field?.label ?? 'Ambiente',
    option: getOptions(field ?? {}).find(
      ({ value: optionValue }) => optionValue === value,
    ),
  }
}

interface DynamicFormProps {
  reservationForm: ReservationForm
  user: SessionUser
}

export function DynamicForm({ reservationForm, user }: DynamicFormProps) {
  const { definition } = reservationForm
  const form = useDynamicForm(reservationForm)
  const { values, areValid } = form
  const date = String(values.date ?? '')
  const roomName = String(values.room ?? '')
  const room = getRoom(definition, roomName)
  const doneSteps = definition.steps.map(({ fields }) =>
    areValid(...fields.map(({ id }) => id)),
  )

  return (
    <ReservationFormLayout
      user={user}
      form={form}
      image={getPhotoUrl(room.option?.image ?? definition.image)}
      summary={[
        { label: 'Data', value: date && formatData(date) },
        { label: room.label, value: room.option?.label ?? roomName },
        ...buildAnswers(definition, values).map(({ label, value }) => ({
          label: label,
          value: value,
        })),
      ]}
      termsText={definition.terms}
    >
      {definition.steps.map(({ title, description, fields }, index) => (
        <FormSection
          key={index}
          step={index + 1}
          title={title}
          description={description}
          isDone={doneSteps[index]}
          isReached={doneSteps.slice(0, index).every(Boolean)}
        >
          {fields
            .filter((field) => isVisible(field, definition, values))
            .map((field) => (
              <DynamicField
                key={field.id}
                field={field}
                form={form}
                definition={definition}
              />
            ))}
        </FormSection>
      ))}
    </ReservationFormLayout>
  )
}
