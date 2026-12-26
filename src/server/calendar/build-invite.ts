import type { InviteTemplate } from '@/schemas/invite.schema'
import type { InviteValues } from '@/constants/invite.constants'
import type { Requester } from '@/types/reservation.types'
import type { CalendarInvite } from '@/server/ports/calendar.port'
import type { ReservationForReview } from '@/server/ports/reservation.repository.port'
import { CAMPUS_OFFSET } from '@/constants/campus.constants'
import { fillTemplate } from '@/modules/calendar/invite-template'
import { getTimeRange, toTime } from '@/modules/reservations/day-schedule'
import { escapeHtml } from '@/server/email/templates/escape-html'
import { formatData } from '@/utils/format'

const MAX_TITLE = 255

interface InviteSource {
  template: InviteTemplate
  reservation: ReservationForReview
  editors: Requester[]
  link: string
}

const toUtc = (date: string, time: string) =>
  new Date(`${date}T${time}:00${CAMPUS_OFFSET}`).toISOString().slice(0, 19)

function toHtml(text: string, link: string) {
  const address = escapeHtml(link)
  return escapeHtml(text)
    .replaceAll(address, `<a href="${address}">${address}</a>`)
    .replace(/\r?\n/g, '<br>')
}

export function buildInvite({
  template,
  reservation,
  editors,
  link,
}: InviteSource): CalendarInvite {
  const { data, ambiente, respostas, token, form, user } = reservation
  const range = getTimeRange(reservation)
  const [start, end] = [toTime(range.start), toTime(range.end)]
  const values: InviteValues = {
    espaco: ambiente,
    codigo: token,
    solicitante: user.name,
    data: formatData(data),
    turno: range.label,
    inicio: start,
    fim: end,
    formulario: form.nome,
    resumo: respostas
      .filter(({ papel }) => papel !== 'periodo')
      .map(({ rotulo, valor }) => `${rotulo}: ${valor}`)
      .join('\n'),
    link,
  }
  const requester = { name: user.name, email: user.email }

  return {
    title: fillTemplate(template.title, values)
      .replace(/\s+/g, ' ')
      .slice(0, MAX_TITLE),
    html: toHtml(fillTemplate(template.description, values), link),
    location: ambiente,
    startsAt: toUtc(data, start),
    endsAt: toUtc(data, end),
    required: [requester],
    optional: editors.filter(
      ({ email }) => email.toLowerCase() !== user.email.toLowerCase(),
    ),
  }
}
