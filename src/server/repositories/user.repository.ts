import type { DatabaseClient } from '@/server/database/prisma'
import type { UserRepository } from '@/server/ports/user.repository.port'
import { isUniqueViolation } from '@/server/database/unique-violation'
import { ConflictError } from '@/server/errors/app-error'

async function rejectDuplicates<T>(operation: Promise<T>) {
  try {
    return await operation
  } catch (error) {
    if (isUniqueViolation(error))
      throw new ConflictError('E-mail ligado a outra conta Microsoft')
    throw error
  }
}

export function createUserRepository(prisma: DatabaseClient): UserRepository {
  return {
    findByEmail: (email) => prisma.user.findUnique({ where: { email } }),
    findByMicrosoftId: (microsoftId) =>
      prisma.user.findUnique({ where: { microsoftId } }),
    findById: (id) =>
      prisma.user.findUnique({
        where: { id },
        include: {
          photo: { select: { updatedAt: true } },
          editableForms: { select: { formId: true } },
        },
      }),
    async listAll() {
      const users = await prisma.user.findMany({
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          jobTitle: true,
          lastLoginAt: true,
          editableForms: { select: { formId: true } },
        },
      })
      return users.map(({ editableForms, ...user }) => ({
        ...user,
        formIds: editableForms.map(({ formId }) => formId),
      }))
    },
    listEditors: (formId) =>
      prisma.user.findMany({
        where: { role: 'EDITOR', editableForms: { some: { formId } } },
        orderBy: { name: 'asc' },
        select: { id: true, name: true, email: true },
      }),
    setAccess: (id, { role, formIds }) =>
      prisma.user.update({
        where: { id },
        data: {
          role,
          editableForms: {
            deleteMany: {},
            create: formIds.map((formId) => ({ formId })),
          },
        },
      }),
    countAdmins: () => prisma.user.count({ where: { role: 'ADMIN' } }),
    delete: (id) => prisma.user.delete({ where: { id } }),
    findPhoto: (userId) => prisma.userPhoto.findUnique({ where: { userId } }),

    create: ({ photo, ...data }) =>
      rejectDuplicates(
        prisma.user.create({
          data: { ...data, ...(photo && { photo: { create: photo } }) },
        }),
      ),

    async update(id, { photo, ...data }) {
      if (photo === null)
        await prisma.userPhoto.deleteMany({ where: { userId: id } })
      return rejectDuplicates(
        prisma.user.update({
          where: { id },
          data: {
            ...data,
            ...(photo && {
              photo: { upsert: { create: photo, update: photo } },
            }),
          },
        }),
      )
    },
  }
}
