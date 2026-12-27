import type { ShiftInput } from '@/schemas/shift.schema'
import type { Shift } from '@/types/shift.types'

export interface ShiftRepository {
  listActive(): Promise<Shift[]>
  listAll(): Promise<Shift[]>
  create(shift: ShiftInput): Promise<unknown>
  update(id: string, shift: ShiftInput): Promise<unknown>
  delete(id: string): Promise<unknown>
}
