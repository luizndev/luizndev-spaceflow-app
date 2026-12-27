import type { AnnouncementRepository } from './announcement.repository.port'
import type { AuditRepository } from './audit.repository.port'
import type { CalendarEventRepository } from './calendar-event.repository.port'
import type { EmailTemplateRepository } from './email-template.repository.port'
import type { FormRepository } from './form.repository.port'
import type { NoticeRepository } from './notice.repository.port'
import type { PhotoRepository } from './photo.repository.port'
import type { ReservationRepository } from './reservation.repository.port'
import type { ShiftRepository } from './shift.repository.port'
import type { UserRepository } from './user.repository.port'
import type { WebhookRepository } from './webhook.repository.port'

export interface Repositories {
  users: UserRepository
  reservations: ReservationRepository
  forms: FormRepository
  notices: NoticeRepository
  shifts: ShiftRepository
  calendarEvents: CalendarEventRepository
  announcements: AnnouncementRepository
  emailTemplates: EmailTemplateRepository
  photos: PhotoRepository
  webhooks: WebhookRepository
  audit: AuditRepository
}

export type Transaction = <T>(
  work: (repositories: Repositories) => Promise<T>,
) => Promise<T>
