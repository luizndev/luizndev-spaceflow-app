import type { Calendar, CalendarInvite } from '@/server/ports/calendar.port'
import type { Requester } from '@/types/reservation.types'

const TIMEOUT_IN_MS = 10_000
const TOKEN_MARGIN_IN_MS = 60_000
const CANCEL_COMMENT = 'Reserva cancelada no SpaceFlow.'
const REASONS: Partial<Record<number, string>> = {
  401: 'A Microsoft recusou o acesso do aplicativo. Confira o segredo e o tenant.',
  403: 'Falta a permissão Calendars.ReadWrite do tipo aplicativo, com o consentimento do administrador.',
  404: 'A Microsoft não encontrou a caixa de correio que organiza os convites.',
}

interface MicrosoftCalendarOptions {
  isConfigured: boolean
  organizerEmail: string
  clientId: string
  clientSecret: string
  tenant: string
  loginUrl: string
  graphUrl: string
  fetch?: typeof globalThis.fetch
  now?: () => number
}

const toAttendees = (people: Requester[], type: 'required' | 'optional') =>
  people.map(({ name, email }) => ({
    type,
    emailAddress: { name, address: email },
  }))

const toEvent = (
  { title, html, location, startsAt, endsAt, ...people }: CalendarInvite,
  transactionId: string,
) => ({
  subject: title,
  body: { contentType: 'HTML', content: html },
  start: { dateTime: startsAt, timeZone: 'UTC' },
  end: { dateTime: endsAt, timeZone: 'UTC' },
  location: { displayName: location },
  attendees: [
    ...toAttendees(people.required, 'required'),
    ...toAttendees(people.optional, 'optional'),
  ],
  transactionId,
})

export function createMicrosoftCalendar({
  isConfigured,
  organizerEmail,
  clientId,
  clientSecret,
  tenant,
  loginUrl,
  graphUrl,
  fetch = globalThis.fetch,
  now = Date.now,
}: MicrosoftCalendarOptions): Calendar {
  let token = { value: '', expiresAt: 0 }

  const post = (url: string, options: RequestInit) =>
    fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_IN_MS),
      ...options,
    })

  async function getToken() {
    if (token.expiresAt > now()) return token.value
    const response = await post(`${loginUrl}/${tenant}/oauth2/v2.0/token`, {
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'client_credentials',
        scope: `${graphUrl}/.default`,
      }),
    })
    if (!response.ok) throw new Error(REASONS[401])
    const body = await response.json()
    token = {
      value: body.access_token,
      expiresAt: now() + body.expires_in * 1000 - TOKEN_MARGIN_IN_MS,
    }
    return token.value
  }

  async function send(path: string, body: object) {
    if (!isConfigured) throw new Error('A agenda não está configurada.')
    const response = await post(
      `${graphUrl}/v1.0/users/${encodeURIComponent(organizerEmail)}${path}`,
      {
        headers: {
          Authorization: `Bearer ${await getToken()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
    )
    if (response.status === 401) token = { value: '', expiresAt: 0 }
    return response
  }

  const fail = ({ status }: Response): never => {
    throw new Error(REASONS[status] ?? `A Microsoft respondeu ${status}.`)
  }

  return {
    isConfigured,
    async create(invite, idempotencyKey) {
      const response = await send('/events', toEvent(invite, idempotencyKey))
      if (!response.ok) return fail(response)
      return (await response.json()).id
    },
    async cancel(externalId) {
      const response = await send(
        `/events/${encodeURIComponent(externalId)}/cancel`,
        { comment: CANCEL_COMMENT },
      )
      if (!response.ok && response.status !== 404) fail(response)
    },
  }
}
