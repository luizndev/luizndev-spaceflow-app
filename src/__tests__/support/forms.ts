import {
  formSchema,
  type ReservationForm,
} from '@/schemas/form-definition.schema'
import { withShiftOptions } from '@/modules/shifts/shifts'
import seed from './seed-forms.json'
import { defaultShifts } from './shifts'

export const seedForms = (): ReservationForm[] =>
  seed.map((form, index) =>
    formSchema.parse({
      ...structuredClone(form),
      ordem: index + 1,
      ativo: true,
    }),
  )

export function getSeedForm(id: string) {
  const form = seedForms().find((candidate) => candidate.id === id)
  if (!form) throw new Error(`Não existe o formulário ${id}`)
  return form
}

export function getOpenForm(id: string) {
  const form = getSeedForm(id)
  return {
    ...form,
    definicao: withShiftOptions(form.definicao, defaultShifts()),
  }
}
