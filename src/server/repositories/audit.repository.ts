import type { Prisma } from '@prisma/client'
import type { DatabaseClient } from '@/server/database/prisma'
import type { AuditRepository } from '@/server/ports/audit.repository.port'

const PAGE_SIZE = 20

const contains = (text: string): Prisma.StringFilter => ({
  contains: text,
  mode: 'insensitive',
})

export function createAuditRepository(prisma: DatabaseClient): AuditRepository {
  return {
    async record({ actor, action, target, details = '' }) {
      await prisma.auditLog.create({
        data: {
          action,
          target,
          details,
          actorId: actor.id,
          actorName: actor.name,
          actorEmail: actor.email,
        },
      })
    },

    async list({ page, action, search }) {
      const where: Prisma.AuditLogWhereInput = {
        ...(action && { action }),
        ...(search && {
          OR: ['target', 'details', 'actorName', 'actorEmail'].map((field) => ({
            [field]: contains(search),
          })),
        }),
      }
      const total = await prisma.auditLog.count({ where })
      const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
      const current = Math.min(page, pageCount)
      const logs = await prisma.auditLog.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (current - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      })
      const start = (current - 1) * PAGE_SIZE
      return {
        logs,
        page: current,
        pageCount,
        total,
        first: total && start + 1,
        last: start + logs.length,
      }
    },

    listByActor: (actorId) =>
      prisma.auditLog.findMany({
        where: { actorId },
        orderBy: { createdAt: 'desc' },
      }),

    async anonymize({ id, name }, replacement) {
      await prisma.auditLog.updateMany({
        where: { actorId: id },
        data: { actorName: replacement, actorEmail: '' },
      })
      await prisma.auditLog.updateMany({
        where: {
          target: name,
          OR: [{ actorId: id }, { action: 'USUARIO_ALTERADO' }],
        },
        data: { target: replacement },
      })
    },

    deleteBefore: (date) =>
      prisma.auditLog.deleteMany({ where: { createdAt: { lt: date } } }),
  }
}
