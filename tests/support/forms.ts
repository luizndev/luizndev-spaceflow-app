import {
  formSchema,
  type ReservationForm,
} from '@/domain/forms/form-definition'
import seed from './seed-forms.json'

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
