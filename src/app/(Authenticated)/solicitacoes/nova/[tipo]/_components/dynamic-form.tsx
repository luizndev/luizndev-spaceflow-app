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

const getRoom = (definicao: FormDefinition, value: string) => {
  const field = getFields(definicao).find(({ id }) => id === 'ambiente')
  return {
    label: field?.rotulo ?? 'Ambiente',
    option: getOptions(field ?? {}).find(({ valor }) => valor === value),
  }
}

interface DynamicFormProps {
  reservationForm: ReservationForm
  user: SessionUser
}

export function DynamicForm({ reservationForm, user }: DynamicFormProps) {
  const { definicao } = reservationForm
  const form = useDynamicForm(reservationForm)
  const { values, areValid } = form
  const date = String(values.data ?? '')
  const roomName = String(values.ambiente ?? '')
  const room = getRoom(definicao, roomName)
  const doneSteps = definicao.etapas.map(({ campos }) =>
    areValid(...campos.map(({ id }) => id)),
  )

  return (
    <ReservationFormLayout
      user={user}
      form={form}
      image={getPhotoUrl(room.option?.imagem ?? definicao.imagem)}
      summary={[
        { label: 'Data', value: date && formatData(date) },
        { label: room.label, value: room.option?.rotulo ?? roomName },
        ...buildAnswers(definicao, values).map(({ rotulo, valor }) => ({
          label: rotulo,
          value: valor,
        })),
      ]}
      termsText={definicao.termos}
    >
      {definicao.etapas.map(({ titulo, descricao, campos }, index) => (
        <FormSection
          key={index}
          step={index + 1}
          title={titulo}
          description={descricao}
          isDone={doneSteps[index]}
          isReached={doneSteps.slice(0, index).every(Boolean)}
        >
          {campos
            .filter((field) => isVisible(field, definicao, values))
            .map((field) => (
              <DynamicField
                key={field.id}
                field={field}
                form={form}
                definicao={definicao}
              />
            ))}
        </FormSection>
      ))}
    </ReservationFormLayout>
  )
}
