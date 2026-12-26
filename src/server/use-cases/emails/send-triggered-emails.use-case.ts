import { randomUUID } from 'node:crypto'
import { ROLE_LABELS } from '@/constants/roles.constants'
import type { EmailValues } from '@/modules/emails/email-variables'
import { chooseTemplates } from '@/modules/emails/choose-templates'
import { loadImages } from '@/server/email/email-images'
import { renderTemplate } from '@/server/email/render-template'
import type {
  EmailEvent,
  EmailRecipient,
} from '@/server/ports/email-notifier.port'
import type {
  EmailTemplateRepository,
  SavedEmailTemplate,
} from '@/server/ports/email-template.repository.port'
import type { Mailer } from '@/server/ports/mailer.port'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'
import type { UserRepository } from '@/server/ports/user.repository.port'
import { getErrorMessage } from '@/utils/errors'
import { formatDateTime } from '@/utils/format'

const RETRY_DELAYS_IN_MS = [0, 2_000, 10_000]
const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds))

const getFirstName = ({ givenName, name }: EmailRecipient) =>
  givenName || name.split(' ')[0]

export const toPersonValues = (
  person: EmailRecipient,
  appUrl: string,
  now = new Date(),
): EmailValues => ({
  name: person.name,
  firstName: getFirstName(person),
  email: person.email,
  jobTitle: person.jobTitle ?? '',
  role: person.role ? ROLE_LABELS[person.role] : '',
  now: formatDateTime(now),
  portalLink: appUrl,
  requestsLink: `${appUrl}/solicitacoes`,
  reviewLink: `${appUrl}/administracao/reservas`,
})

interface Dependencies {
  emailTemplates: Pick<
    EmailTemplateRepository,
    'listActive' | 'markSent' | 'markFailed'
  >
  users: Pick<UserRepository, 'findById' | 'listEditors'>
  photos: Pick<PhotoRepository, 'findById'>
  mailer: Mailer
  appUrl: string
  delays?: number[]
}

export function createSendTriggeredEmails({
  emailTemplates,
  users,
  photos,
  mailer,
  appUrl,
  delays = RETRY_DELAYS_IN_MS,
}: Dependencies) {
  async function findRecipients({
    to,
  }: Pick<EmailEvent, 'to'>): Promise<EmailRecipient[]> {
    const people =
      'editorsOf' in to ? await users.listEditors(to.editorsOf) : [to]
    return Promise.all(
      people.map(async (person) => ({
        ...person,
        ...(await users.findById(person.id)),
      })),
    )
  }

  async function sendTemplate(
    template: SavedEmailTemplate,
    person: EmailRecipient,
    { values, answers = [], cc }: EmailEvent,
  ) {
    const { images, getImageUrl } = await loadImages(
      template.design,
      photos,
      appUrl,
    )
    const { subject, html } = await renderTemplate(template, {
      values: { ...toPersonValues(person, appUrl), ...values },
      answers,
      getImageUrl,
    })
    await mailer.send({
      to: person.email,
      ...(cc && { cc }),
      subject,
      html,
      images,
      idempotencyKey: randomUUID(),
    })
  }

  async function deliver(
    template: SavedEmailTemplate,
    person: EmailRecipient,
    event: EmailEvent,
  ) {
    let problem = ''
    for (const delay of delays) {
      if (delay) await wait(delay)
      try {
        await sendTemplate(template, person, event)
        await emailTemplates.markSent(template.id)
        return
      } catch (error) {
        problem = getErrorMessage(error)
      }
    }
    console.error(`E-mail "${template.name}" não enviado: ${problem}`)
    await emailTemplates.markFailed(template.id, problem)
  }

  return async function sendTriggeredEmails(event: EmailEvent) {
    try {
      const templates = chooseTemplates(
        await emailTemplates.listActive(event.trigger),
        event.formId,
      )
      if (templates.length === 0) return
      const people = await findRecipients(event)
      await Promise.all(
        templates.flatMap((template) =>
          people.map((person) => deliver(template, person, event)),
        ),
      )
    } catch (error) {
      console.error('Erro ao preparar os e-mails:', getErrorMessage(error))
    }
  }
}
