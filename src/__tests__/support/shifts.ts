import type { FieldRole } from '@/constants/form-options.constants'
import type { Answer } from '@/types/reservation.types'
import type { Shift } from '@/types/shift.types'
import { formatShift } from '@/modules/shifts/shifts'

export const defaultShifts = (): Shift[] => [
  {
    id: 'matutino',
    name: 'Matutino',
    startsAt: '07:00',
    endsAt: '12:00',
    isActive: true,
  },
  {
    id: 'vespertino',
    name: 'Vespertino',
    startsAt: '13:00',
    endsAt: '17:00',
    isActive: true,
  },
  {
    id: 'noturno',
    name: 'Noturno',
    startsAt: '19:00',
    endsAt: '22:00',
    isActive: true,
  },
]

export function getShiftSlot(id: string) {
  const shift = defaultShifts().find((candidate) => candidate.id === id)
  if (!shift) throw new Error(`Não existe o turno ${id}`)
  const { isActive: _, ...slot } = shift
  return slot
}

export function shiftAnswer(id: string): Answer {
  const turno = getShiftSlot(id)
  const papel: FieldRole = 'periodo'
  return {
    id: 'turno',
    rotulo: 'Turno',
    valor: formatShift(turno),
    papel,
    turno,
  }
}
