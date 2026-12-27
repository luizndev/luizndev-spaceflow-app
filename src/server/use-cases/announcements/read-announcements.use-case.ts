import type { SessionUser } from '@/types/user.types'
import type { AnnouncementSchedule } from '@/types/notice.types'
import type { AnnouncementRepository } from '@/server/ports/announcement.repository.port'
import { isAdmin } from '@/modules/auth/permissions'
import { getAnnouncementStatus } from '@/modules/notices/announcement-period'
import { getAudiences } from '@/schemas/notice.schema'
import { AppError } from '@/server/errors/app-error'

type Reader = Pick<SessionUser, 'id' | 'role'>

interface Dependencies {
  announcements: AnnouncementRepository
  today: () => string
}

export function createReadAnnouncements({
  announcements,
  today,
}: Dependencies) {
  const canSee = (user: Reader, announcement: AnnouncementSchedule) =>
    isAdmin(user) ||
    (getAnnouncementStatus(announcement, today()) === 'NO_AR' &&
      getAudiences(user.role).includes(announcement.audience))

  return {
    listPendingAnnouncements: (user: Reader) =>
      announcements.listPending(user.id, getAudiences(user.role), today()),

    async markAnnouncementAsSeen(id: string, user: Reader) {
      const announcement = await announcements.findById(id)
      if (!announcement || !canSee(user, announcement))
        throw new AppError(404, 'Comunicado não encontrado')
      await announcements.markAsSeen(id, user.id)
    },

    async getAnnouncementMedia(id: string, user: Reader) {
      const media = await announcements.findMedia(id)
      if (!media || !canSee(user, media.announcement))
        throw new AppError(404, 'Arquivo não encontrado')
      return media
    },
  }
}
