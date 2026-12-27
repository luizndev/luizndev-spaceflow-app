import type { UserAccess } from '@/types/user.types'
import type {
  DayGroup,
  ManagedForm,
  Reservation,
} from '@/types/reservation.types'
import type { FormRepository } from '@/server/ports/form.repository.port'
import type { ReservationRepository } from '@/server/ports/reservation.repository.port'
import { z } from 'zod'
import { isAdmin } from '@/modules/auth/permissions'
import { type FormDefinition } from '@/schemas/form-definition.schema'
import { getFields, getOptions } from '@/modules/forms/form-fields'
import { addDays } from '@/modules/reservations/reservation-dates'
import { groupByDay } from '@/modules/reservations/reservation-agenda'

const MAX_UPCOMING = 100
const MAX_DAYS = 4
const isDate = (value: unknown): value is string =>
  z.iso.date().safeParse(value).success

const countSpaces = (definition: FormDefinition) =>
  getFields(definition)
    .filter(({ id }) => id === 'room')
    .flatMap(getOptions).length

function toUpcomingDays(reservations: Reservation[]) {
  const days = groupByDay(reservations)
  if (reservations.length === MAX_UPCOMING && days.length > 1) days.pop()
  return days.slice(0, MAX_DAYS)
}

export interface ManagementOverview {
  today: string
  day: string
  forms: ManagedForm[]
  todayItems: Reservation[]
  dayItems: Reservation[]
  upcomingDays: DayGroup[]
  pending: number
}

interface Dependencies {
  reservations: Pick<ReservationRepository, 'listSchedule' | 'countAwaiting'>
  forms: Pick<FormRepository, 'listDefinitions'>
  today: () => string
}

export function createGetManagementOverview({
  reservations,
  forms,
  today,
}: Dependencies) {
  return async (
    user: UserAccess,
    requestedDay?: unknown,
  ): Promise<ManagementOverview> => {
    const formIds = isAdmin(user) ? null : user.formIds
    const now = today()
    const day = isDate(requestedDay) ? requestedDay : now
    const [allForms, todayItems, dayItems, upcoming, pending] =
      await Promise.all([
        forms.listDefinitions(),
        reservations.listSchedule(formIds, { from: now, to: now }),
        day === now
          ? null
          : reservations.listSchedule(formIds, { from: day, to: day }),
        reservations.listSchedule(formIds, {
          from: addDays(now, 1),
          take: MAX_UPCOMING,
        }),
        reservations.countAwaiting(formIds, now),
      ])
    const managed = allForms.filter(
      ({ id }) => !formIds || formIds.includes(id),
    )

    return {
      today: now,
      day,
      forms: managed.map(({ id, name, isActive, definition }) => ({
        id,
        name,
        isActive,
        color: definition.color,
        spaces: countSpaces(definition),
      })),
      todayItems,
      dayItems: dayItems ?? todayItems,
      upcomingDays: toUpcomingDays(upcoming),
      pending,
    }
  }
}
