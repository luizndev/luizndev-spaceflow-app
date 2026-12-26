import type { Prisma } from '@prisma/client'
import type {
  FormDefinition,
  ReservationForm,
} from '@/schemas/form-definition.schema'
import { fromJson, toJson } from '@/server/database/json'
import type { DatabaseClient } from '@/server/database/prisma'
import { isUniqueViolation } from '@/server/database/unique-violation'
import { ConflictError } from '@/server/errors/app-error'
import type { FormRepository } from '@/server/ports/form.repository.port'

const IN_ORDER: Prisma.FormOrderByWithRelationInput[] = [
  { position: 'asc' },
  { name: 'asc' },
]
const FIELDS = {
  id: true,
  name: true,
  description: true,
  definition: true,
  position: true,
  isActive: true,
} as const

const withDefinition = <T extends { definition: Prisma.JsonValue }>(
  form: T,
) => ({
  ...form,
  definition: fromJson<FormDefinition>(form.definition),
})
const toRecord = <T extends Omit<ReservationForm, 'id'>>(form: T) => ({
  ...form,
  definition: toJson(form.definition),
})

export function createFormRepository(prisma: DatabaseClient): FormRepository {
  return {
    async listActive() {
      const forms = await prisma.form.findMany({
        where: { isActive: true },
        orderBy: IN_ORDER,
        select: FIELDS,
      })
      return forms.map(withDefinition)
    },
    async listDefinitions() {
      const forms = await prisma.form.findMany({
        orderBy: IN_ORDER,
        select: FIELDS,
      })
      return forms.map(withDefinition)
    },
    async listAll() {
      const forms = await prisma.form.findMany({
        orderBy: IN_ORDER,
        select: { ...FIELDS, _count: { select: { reservations: true } } },
      })
      return forms.map(withDefinition)
    },
    async findById(id) {
      const form = await prisma.form.findUnique({
        where: { id },
        select: FIELDS,
      })
      return form && withDefinition(form)
    },
    countByIds: (ids) => prisma.form.count({ where: { id: { in: ids } } }),

    async create(form) {
      try {
        return await prisma.form.create({
          data: toRecord(form),
          select: FIELDS,
        })
      } catch (error) {
        if (isUniqueViolation(error))
          throw new ConflictError('Já existe um formulário com esse endereço')
        throw error
      }
    },
    update: (id, form) =>
      prisma.form.update({
        where: { id },
        data: toRecord(form),
        select: FIELDS,
      }),
  }
}
