import type { EmailMessage, Mailer } from '@/server/ports/mailer.port'
import { toPlainText } from 'react-email'
import { Resend } from 'resend'
import { env } from '@/server/config/env'

export const MAILER_NOT_CONFIGURED = 'Defina RESEND_API_KEY para enviar e-mails'

async function send({
  to,
  cc = [],
  subject,
  html,
  images = [],
  idempotencyKey,
}: EmailMessage) {
  const { apiKey, from } = env.email
  const text = toPlainText(html)

  if (!apiKey) {
    if (env.isProduction) throw new Error(MAILER_NOT_CONFIGURED)
    console.info(
      `\n[e-mail não enviado: sem RESEND_API_KEY] ${to} | ${subject}\n${text}\n`,
    )
    return
  }

  const { error } = await new Resend(apiKey).emails.send(
    {
      from,
      to,
      ...(cc.length > 0 && { cc }),
      subject,
      html,
      text,
      ...(images.length > 0 && {
        attachments: images.map(({ id, content, contentType }) => ({
          filename: `${id}.${contentType.split('/')[1]}`,
          content: Buffer.from(content),
          contentType,
          contentId: id,
        })),
      }),
    },
    { idempotencyKey },
  )
  if (error) throw new Error(`Resend: ${error.message}`)
}

export const mailer: Mailer = {
  get isConfigured() {
    return Boolean(env.email.apiKey)
  },
  send,
}
