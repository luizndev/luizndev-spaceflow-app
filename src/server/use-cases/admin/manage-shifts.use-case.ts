import type { Person } from '@/types/user.types'
import type { Shift } from '@/types/shift.types'
import type { Transaction } from '@/server/ports/repositories.port'
import { type ShiftInput, shiftSchema } from '@/schemas/shift.schema'
import { formatPeriod, formatShift, overlaps } from '@/modules/shifts/shifts'
import {
  AppError,
  ConflictError,
  ValidationError,
} from '@/server/errors/app-error'
import { parseInput } from '@/server/validation/parse-input'

const LAST_ACTIVE =
  'Deixe pelo menos um turno ativo: todos os formulários usam os turnos.'

function rejectConflicts(shift: ShiftInput, others: Shift[]) {
  const name = shift.name.toLowerCase()
  if (others.some((other) => other.name.toLowerCase() === name))
    throw new ValidationError({ name: 'Já existe um turno com esse nome' })

  const active = others.filter(({ isActive }) => isActive)
  if (!shift.isActive) {
    if (active.length === 0) throw new ConflictError(LAST_ACTIVE)
    return
  }
  const taken = active.find((other) => overlaps(other, shift))
  if (taken)
    throw new ValidationError({
      startsAt: `Esse horário bate com o turno ${taken.name}, das ${formatPeriod(taken)}`,
    })
}

function describeChange(current: Shift, next: ShiftInput) {
  const changes = [
    current.name !== next.name && `Antes: ${current.name}`,
    formatPeriod(current) !== formatPeriod(next) &&
      `De ${formatPeriod(current)} para ${formatPeriod(next)}`,
    current.isActive !== next.isActive &&
      (next.isActive ? 'Ativado' : 'Desativado'),
  ]
  return changes.filter(Boolean).join('. ')
}

export function createShiftUseCases({
  transaction,
}: {
  transaction: Transaction
}) {
  function split(shifts: Shift[], id: string) {
    const shift = shifts.find((item) => item.id === id)
    if (!shift) throw new AppError(404, 'Turno não encontrado')
    return { shift, others: shifts.filter((item) => item !== shift) }
  }

  return {
    async createShift(input: unknown, admin: Person) {
      const shift = parseInput(shiftSchema, input)
      await transaction(async ({ shifts, audit }) => {
        rejectConflicts(shift, await shifts.listAll())
        await shifts.create(shift)
        await audit.record({
          actor: admin,
          action: 'TURNO_CRIADO',
          target: formatShift(shift),
        })
      })
    },

    async updateShift(id: string, input: unknown, admin: Person) {
      const next = parseInput(shiftSchema, input)
      await transaction(async ({ shifts, audit }) => {
        const { shift, others } = split(await shifts.listAll(), id)
        rejectConflicts(next, others)
        await shifts.update(id, next)
        await audit.record({
          actor: admin,
          action: 'TURNO_ALTERADO',
          target: next.name,
          details: describeChange(shift, next),
        })
      })
    },

    async deleteShift(id: string, admin: Person) {
      await transaction(async ({ shifts, audit }) => {
        const { shift, others } = split(await shifts.listAll(), id)
        if (!others.some(({ isActive }) => isActive))
          throw new ConflictError(LAST_ACTIVE)
        await shifts.delete(id)
        await audit.record({
          actor: admin,
          action: 'TURNO_EXCLUIDO',
          target: formatShift(shift),
        })
      })
    },
  }
}
