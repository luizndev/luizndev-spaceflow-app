import type { FormDefinition } from '@/schemas/form-definition.schema'
import type { ShiftSlot } from '@/schemas/shift.schema'
import type { Shift } from '@/types/shift.types'

type Period = Pick<ShiftSlot, 'startsAt' | 'endsAt'>

export const formatPeriod = ({ startsAt, endsAt }: Period) =>
  `${startsAt} às ${endsAt}`
export const formatShift = (shift: Omit<ShiftSlot, 'id'>) =>
  `${shift.name} (${formatPeriod(shift)})`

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
  const opcoes = [
    {
      grupo: 'Turnos',
      itens: shifts.map((shift) => ({
        valor: shift.id,
        rotulo: formatShift(shift),
        turno: toSlot(shift),
      })),
    },
  ]
  return {
    ...definition,
    etapas: definition.etapas.map((step) => ({
      ...step,
      campos: step.campos.map((field) =>
        field.tipo === 'turno' ? { ...field, opcoes } : field,
      ),
    })),
  }
}
