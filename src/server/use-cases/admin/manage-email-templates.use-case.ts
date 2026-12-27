import { getTrigger } from '@/constants/email-triggers.constants'
import {
  getSampleValues,
  getVariableGroups,
  SAMPLE_ANSWERS,
} from '@/modules/emails/email-variables'
import {
  type EmailTemplate,
  emailTemplateSchema,
} from '@/schemas/email-template.schema'
import { getImageAddress } from '@/modules/emails/email-images'
import { loadImages } from '@/server/email/email-images'
import { exportHtml } from '@/server/email/export-html'
import { renderTemplate } from '@/server/email/render-template'
import { AppError } from '@/server/errors/app-error'
import type { EmailRecipient } from '@/server/ports/email-notifier.port'
import type { EmailTemplateRepository } from '@/server/ports/email-template.repository.port'
import type { FormRepository } from '@/server/ports/form.repository.port'
import type { Mailer } from '@/server/ports/mailer.port'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'
import type { Transaction } from '@/server/ports/repositories.port'
import { toPersonValues } from '@/server/use-cases/emails/send-triggered-emails.use-case'
import { parseInput } from '@/server/validation/parse-input'
import type { Person } from '@/types/user.types'
import { getErrorMessage } from '@/utils/errors'

const describe = ({ trigger, isActive }: EmailTemplate) =>
  `Gatilho: ${getTrigger(trigger).label}. ${isActive ? 'Ativo' : 'Desativado'}`

const TEMPLATE_FIELDS = [
  'name',
  'trigger',
  'formIds',
  'subject',
  'preheader',
  'isActive',
  'design',
  'html',
] as const satisfies (keyof EmailTemplate)[]

const withoutHistory = (template: EmailTemplate) =>
  Object.fromEntries(
    TEMPLATE_FIELDS.map((field) => [field, template[field]]),
  ) as unknown as EmailTemplate

interface Dependencies {
  transaction: Transaction
  forms: Pick<FormRepository, 'listDefinitions'>
  photos: Pick<PhotoRepository, 'findById'>
  mailer: Mailer
  appUrl: string
}

export function createEmailTemplateUseCases({
  transaction,
  forms,
  photos,
  mailer,
  appUrl,
}: Dependencies) {
  function readTemplate(input: unknown) {
    const template = parseInput(emailTemplateSchema, input)
    const { hasReservation } = getTrigger(template.trigger)
    return {
      ...template,
      formIds: hasReservation ? [...new Set(template.formIds)] : [],
    }
  }

  async function findTemplate(repository: EmailTemplateRepository, id: string) {
    const template = await repository.findById(id)
    if (!template) throw new AppError(404, 'Template não encontrado')
    return template
  }

  async function getValues(template: EmailTemplate) {
    const chosen = (await forms.listDefinitions()).filter(({ id }) =>
      template.formIds.includes(id),
    )
    return getSampleValues(getVariableGroups(template.trigger, chosen))
  }

  return {
    async createEmailTemplate(input: unknown, admin: Person) {
      const template = readTemplate(input)
      return transaction(async ({ emailTemplates, audit }) => {
        const { id } = await emailTemplates.create(template)
        await audit.record({
          actor: admin,
          action: 'EMAIL_CRIADO',
          target: template.name,
          details: describe(template),
        })
        return { id }
      })
    },

    async updateEmailTemplate(id: string, input: unknown, admin: Person) {
      const template = readTemplate(input)
      return transaction(async ({ emailTemplates, audit }) => {
        await findTemplate(emailTemplates, id)
        await emailTemplates.update(id, template)
        await audit.record({
          actor: admin,
          action: 'EMAIL_ALTERADO',
          target: template.name,
          details: describe(template),
        })
        return { id }
      })
    },

    async setEmailTemplateActive(id: string, isActive: boolean, admin: Person) {
      await transaction(async ({ emailTemplates, audit }) => {
        const template = await findTemplate(emailTemplates, id)
        await emailTemplates.update(id, { isActive })
        await audit.record({
          actor: admin,
          action: 'EMAIL_ALTERADO',
          target: template.name,
          details: describe({ ...template, isActive }),
        })
      })
    },

    async duplicateEmailTemplate(id: string, admin: Person) {
      return transaction(async ({ emailTemplates, audit }) => {
        const template = await findTemplate(emailTemplates, id)
        const copy = {
          ...withoutHistory(template),
          name: `Cópia de ${template.name}`.slice(0, 80),
          isActive: false,
        }
        const created = await emailTemplates.create(copy)
        await audit.record({
          actor: admin,
          action: 'EMAIL_CRIADO',
          target: copy.name,
          details: describe(copy),
        })
        return { id: created.id }
      })
    },

    async deleteEmailTemplate(id: string, admin: Person) {
      await transaction(async ({ emailTemplates, audit }) => {
        const { name } = await findTemplate(emailTemplates, id)
        await emailTemplates.delete(id)
        await audit.record({
          actor: admin,
          action: 'EMAIL_EXCLUIDO',
          target: name,
        })
      })
    },

    async previewEmailTemplate(input: unknown) {
      const template = readTemplate(input)
      return renderTemplate(template, {
        values: await getValues(template),
        answers: SAMPLE_ANSWERS,
        getImageUrl: (src) => getImageAddress(src),
      })
    },

    async exportEmailHtml(input: unknown) {
      return { html: await exportHtml(readTemplate(input)) }
    },

    async sendTestEmail(input: unknown, admin: EmailRecipient) {
      const template = readTemplate(input)
      const { images, getImageUrl } = await loadImages(template, photos, appUrl)
      const { subject, html } = await renderTemplate(template, {
        values: {
          ...(await getValues(template)),
          ...toPersonValues(admin, appUrl),
        },
        answers: SAMPLE_ANSWERS,
        getImageUrl,
        appUrl,
      })
      try {
        await mailer.send({
          to: admin.email,
          subject: `[Teste] ${subject}`,
          html,
          images,
        })
      } catch (error) {
        throw new AppError(502, getErrorMessage(error))
      }
      return { to: admin.email, isDelivered: mailer.isConfigured }
    },
  }
}
