import type { DatabaseClient } from '@/server/database/prisma'
import type { ShiftRepository } from '@/server/ports/shift.repository.port'

const BY_TIME = [{ startsAt: 'asc' }, { name: 'asc' }] as const

export function createShiftRepository(prisma: DatabaseClient): ShiftRepository {
  return {
    listActive: () =>
      prisma.shift.findMany({
        where: { isActive: true },
        orderBy: [...BY_TIME],
      }),
    listAll: () => prisma.shift.findMany({ orderBy: [...BY_TIME] }),
    create: (data) => prisma.shift.create({ data }),
    update: (id, data) => prisma.shift.update({ where: { id }, data }),
    delete: (id) => prisma.shift.delete({ where: { id } }),
  }
}
