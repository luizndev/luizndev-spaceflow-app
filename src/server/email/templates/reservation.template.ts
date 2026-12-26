import type { FormDefinition } from '@/domain/forms/form-definition'
import type { Answer } from '@/domain/reservations/reservation.types'
import type { EmailMessage } from '@/server/ports/mailer.port'
import { formatData } from '@/lib/format'
import { emailLayout } from './email-layout.template'
import { escapeHtml } from './escape-html'

const strong = (value: string) => `<strong>${escapeHtml(value)}</strong>`

interface ReservationEmail {
  reservation: {
    token: string
    data: string
    ambiente: string
    respostas: Answer[]
  }
  form: { nome: string; definicao: Pick<FormDefinition, 'forumPorEmail'> }
  user: { name: string; email: string }
  copyEmails?: string[]
}

function getIntro({ reservation, form, user }: ReservationEmail) {
  const when = strong(formatData(reservation.data))
  const where = strong(reservation.ambiente)
  if (form.definicao.forumPorEmail) {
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
  const hasForum = form.definicao.forumPorEmail
  const subject = hasForum ? 'Confirmação de Reserva' : 'Solicitação recebida'
  const answers = reservation.respostas
    .map(
      ({ rotulo, valor }) => `<p>${escapeHtml(rotulo)}: ${strong(valor)}</p>`,
    )
    .join('')

  return {
    to: user.email,
    ...(hasForum && { cc: copyEmails }),
    subject: `${subject} - ${reservation.token}`,
    html: emailLayout({
      title: hasForum
        ? `Confirmação de Reserva: ${form.nome}`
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
