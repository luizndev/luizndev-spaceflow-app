import type { EmailTemplate as EmailTemplateRow } from '@prisma/client'
import type { EmailTrigger } from '@/constants/email-triggers.constants'
import type {
  EmailDesign,
  EmailTemplate,
} from '@/schemas/email-template.schema'
import { fromJson, toJson } from '@/server/database/json'
import type { DatabaseClient } from '@/server/database/prisma'
import type {
  EmailTemplateRepository,
  SavedEmailTemplate,
} from '@/server/ports/email-template.repository.port'

const toTemplate = (row: EmailTemplateRow): SavedEmailTemplate => ({
  ...row,
  trigger: row.trigger as EmailTrigger,
  design: fromJson<EmailDesign>(row.design),
})

const toRecord = <T extends Partial<EmailTemplate>>({
  design,
  ...template
}: T) => ({ ...template, ...(design && { design: toJson(design) }) })

export function createEmailTemplateRepository(
  prisma: DatabaseClient,
): EmailTemplateRepository {
  return {
    async listAll() {
      const rows = await prisma.emailTemplate.findMany({
        orderBy: { createdAt: 'asc' },
      })
      return rows.map(toTemplate)
    },
    async listActive(trigger) {
      const rows = await prisma.emailTemplate.findMany({
        where: { trigger, isActive: true },
        orderBy: { createdAt: 'asc' },
      })
      return rows.map(toTemplate)
    },
    async findById(id) {
      const row = await prisma.emailTemplate.findUnique({ where: { id } })
      return row && toTemplate(row)
    },
    create: ({ design, ...template }) =>
      prisma.emailTemplate.create({
        data: { ...template, design: toJson(design) },
        select: { id: true },
      }),
    update: (id, template) =>
      prisma.emailTemplate.update({ where: { id }, data: toRecord(template) }),
    delete: (id) => prisma.emailTemplate.delete({ where: { id } }),
    markSent: (id) =>
      prisma.emailTemplate.updateMany({
        where: { id },
        data: {
          sentCount: { increment: 1 },
          lastSentAt: new Date(),
          lastError: '',
        },
      }),
    markFailed: (id, lastError) =>
      prisma.emailTemplate.updateMany({ where: { id }, data: { lastError } }),
  }
}
