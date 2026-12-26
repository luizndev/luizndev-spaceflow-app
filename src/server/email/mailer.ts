import type { EmailMessage, Mailer } from '@/server/ports/mailer.port'
import { Resend } from 'resend'
import { env } from '@/server/config/env'

const toPlainText = (html: string) =>
  html
    .replace(/<style>[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\n\s*/g, '\n')
    .trim()

async function send({ to, cc = [], subject, html }: EmailMessage) {
  const { apiKey, from } = env.email

  if (!apiKey) {
    if (env.isProduction) throw new Error('Defina RESEND_API_KEY')
    console.info(
      `\n[e-mail não enviado: sem RESEND_API_KEY] ${to} | ${subject}\n${toPlainText(html)}\n`,
    )
    return
  }

  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    ...(cc.length > 0 && { cc }),
    subject,
    html,
    text: toPlainText(html),
  })
  if (error) throw new Error(`Resend: ${error.message}`)
}

export const mailer: Mailer = { send }
