import type { FormDefinition } from '@/schemas/form-definition.schema'
import type { Answer } from '@/types/reservation.types'
import type { EmailMessage } from '@/server/ports/mailer.port'
import { formatData } from '@/utils/format'
import { emailLayout } from './email-layout.template'
import { escapeHtml } from './escape-html'

const strong = (value: string) => `<strong>${escapeHtml(value)}</strong>`

interface ReservationEmail {
  reservation: {
    token: string
    date: string
    room: string
    answers: Answer[]
  }
  form: { name: string; definition: Pick<FormDefinition, 'emailForum'> }
  user: { name: string; email: string }
  copyEmails?: string[]
}

function getIntro({ reservation, form, user }: ReservationEmail) {
  const when = strong(formatData(reservation.date))
  const where = strong(reservation.room)
  if (form.definition.emailForum) {
    return `
      <p>Olá,</p>
      <p>Iniciando este fórum para uma reserva feita para o dia ${when} no ambiente ${where}.</p>
      <p>Solicitante: ${strong(user.name)}</p>`
  }
  return `
      <p>Olá, ${escapeHtml(user.name)}!</p>
      <p>Sua solicitação do ambiente ${where} para o dia ${when} foi registrada e aguarda confirmação.</p>`
}

export function reservationEmail({
  reservation,
  form,
  user,
  copyEmails,
}: ReservationEmail): EmailMessage {
  const hasForum = form.definition.emailForum
  const subject = hasForum ? 'Confirmação de Reserva' : 'Solicitação recebida'
  const answers = reservation.answers
    .map(
      ({ label, value }) =>
        `<p>${escapeHtml(label)}: ${strong(value).replaceAll('\n', '<br>')}</p>`,
    )
    .join('')

  return {
    to: user.email,
    ...(hasForum && { cc: copyEmails }),
    subject: `${subject} - ${reservation.token}`,
    html: emailLayout({
      title: hasForum
        ? `Confirmação de Reserva: ${form.name}`
        : 'Recebemos sua solicitação',
      content: `
      ${getIntro({ reservation, form, user })}
      <div class="token">Token: ${escapeHtml(reservation.token)}</div>
      ${answers && `<div class="info">${answers}</div>`}
      <p>Acompanhe o andamento em Solicitações, no SpaceFlow.</p>
      <p>Se você não fez esta solicitação, por favor, entre em contato com o suporte.</p>`,
    }),
  }
}
