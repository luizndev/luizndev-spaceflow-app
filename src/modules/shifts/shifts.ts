import type { FormDefinition } from '@/schemas/form-definition.schema'
import type { ShiftSlot } from '@/schemas/shift.schema'
import type { Shift } from '@/types/shift.types'

type Period = Pick<ShiftSlot, 'startsAt' | 'endsAt'>

export const formatHours = ({ startsAt, endsAt }: Period) =>
  `${startsAt} às ${endsAt}`
export const formatShift = (shift: Omit<ShiftSlot, 'id'>) =>
  `${shift.name} (${formatHours(shift)})`

export const overlaps = (a: Period, b: Period) =>
  a.startsAt < b.endsAt && b.startsAt < a.endsAt

const toSlot = ({ id, name, startsAt, endsAt }: Shift): ShiftSlot => ({
  id,
  name,
  startsAt,
  endsAt,
})

export function withShiftOptions(
  definition: FormDefinition,
  shifts: Shift[],
): FormDefinition {
  const options = [
    {
      group: 'Turnos',
      items: shifts.map((shift) => ({
        value: shift.id,
        label: formatShift(shift),
        shift: toSlot(shift),
      })),
    },
  ]
  return {
    ...definition,
    steps: definition.steps.map((step) => ({
      ...step,
      fields: step.fields.map((field) =>
        field.type === 'turno' ? { ...field, options } : field,
      ),
    })),
  }
}
