import type { Requester } from '@/types/reservation.types'

export interface CalendarInvite {
  title: string
  html: string
  location: string
  startsAt: string
  endsAt: string
  required: Requester[]
  optional: Requester[]
}

export interface Calendar {
  isConfigured: boolean
  create(invite: CalendarInvite, idempotencyKey: string): Promise<string>
  cancel(externalId: string): Promise<void>
}
