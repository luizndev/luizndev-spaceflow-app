import type { InviteTemplate } from '@/schemas/invite.schema'
import type { CalendarProblem } from '@/types/calendar.types'

export interface CalendarEvent {
  id: string
  externalId: string | null
}

export interface CalendarEventRepository {
  getTemplate(): Promise<InviteTemplate>
  saveTemplate(template: InviteTemplate): Promise<unknown>
  queue(token: string): Promise<unknown>
  requeue(token: string): Promise<boolean>
  findByToken(token: string): Promise<CalendarEvent | null>
  markCreated(id: string, externalId: string): Promise<boolean>
  markFailed(id: string, error: string): Promise<unknown>
  remove(id: string): Promise<unknown>
  listProblems(): Promise<CalendarProblem[]>
  listUpcomingByUser(userId: string, from: string): Promise<string[]>
}
