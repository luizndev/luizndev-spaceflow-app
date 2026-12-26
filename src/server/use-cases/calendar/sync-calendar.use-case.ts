import type { Calendar } from '@/server/ports/calendar.port'
import type {
  CalendarEvent,
  CalendarEventRepository,
} from '@/server/ports/calendar-event.repository.port'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import type { UserRepository } from '@/server/ports/user.repository.port'
import { getErrorMessage } from '@/utils/errors'
import { AppError } from '@/server/errors/app-error'
import { buildInvite } from '@/server/calendar/build-invite'

const RETRY_DELAYS_IN_MS = [0, 2_000, 10_000]
const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds))

interface Dependencies {
  calendar: Calendar
  calendarEvents: CalendarEventRepository
  reservations: Pick<ReservationRepository, 'findForReview'>
  users: Pick<UserRepository, 'listEditors'>
  appUrl: string
  delays?: number[]
}

export function createCalendarSync({
  calendar,
  calendarEvents,
  reservations,
  users,
  appUrl,
  delays = RETRY_DELAYS_IN_MS,
}: Dependencies) {
  async function apply(token: string, { id, externalId }: CalendarEvent) {
    const reservation = await reservations.findForReview(token)
    if (reservation?.status !== 'CONFIRMADO') {
      if (externalId) await calendar.cancel(externalId)
      await calendarEvents.remove(id)
      return
    }
    if (externalId) {
      await calendarEvents.markCreated(id, externalId)
      return
    }
    const [template, editors] = await Promise.all([
      calendarEvents.getTemplate(),
      users.listEditors(reservation.formId),
    ])
    const invite = buildInvite({
      template,
      reservation,
      editors,
      link: `${appUrl}/solicitacoes`,
    })
    const createdId = await calendar.create(invite, id)
    const isStillWanted = await calendarEvents.markCreated(id, createdId)
    if (!isStillWanted) await calendar.cancel(createdId)
  }

  async function attempt(token: string) {
    const event = await calendarEvents.findByToken(token)
    if (!event) return null
    try {
      await apply(token, event)
      return null
    } catch (error) {
      const message = getErrorMessage(error)
      await calendarEvents.markFailed(event.id, message)
      return message
    }
  }

  return {
    async syncCalendar(token: string) {
      for (const delay of delays) {
        if (delay) await wait(delay)
        if (!(await attempt(token))) return
      }
      console.error(`Convite da agenda não enviado para o pedido ${token}`)
    },

    async resendInvite(token: string) {
      const error = await attempt(token)
      if (error) throw new AppError(502, error)
    },

    async cancelInvites(externalIds: string[]) {
      const results = await Promise.allSettled(
        externalIds.map((externalId) => calendar.cancel(externalId)),
      )
      const failed = results.filter(({ status }) => status === 'rejected')
      if (failed.length > 0)
        console.error(`${failed.length} convites da agenda não cancelados`)
    },
  }
}
