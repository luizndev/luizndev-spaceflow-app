import type { FormRepository } from '@/server/ports/form.repository.port'
import type { ShiftRepository } from '@/server/ports/shift.repository.port'
import { withShiftOptions } from '@/modules/shifts/shifts'

interface Dependencies {
  forms: Pick<FormRepository, 'findById'>
  shifts: Pick<ShiftRepository, 'listActive'>
}

export function createFindOpenForm({ forms, shifts }: Dependencies) {
  return async function findOpenForm(id: string) {
    const [form, activeShifts] = await Promise.all([
      forms.findById(id),
      shifts.listActive(),
    ])
    if (!form?.isActive) return null
    return {
      ...form,
      definition: withShiftOptions(form.definition, activeShifts),
    }
  }
}

export type FindOpenForm = ReturnType<typeof createFindOpenForm>
