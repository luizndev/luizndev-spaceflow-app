import type { Announcement } from '@/domain/notices/notice.types'
import type { DatabaseClient } from '@/server/database/prisma'
import type {
  AnnouncementRecord,
  AnnouncementRepository,
} from '@/server/ports/announcement.repository.port'
import { getMediaKind } from '@/domain/notices/announcement-media'

const MEDIA_SUMMARY = {
  media: { select: { updatedAt: true, contentType: true } },
} as const

interface AnnouncementRow extends AnnouncementRecord {
  createdAt: Date
  media: { updatedAt: Date; contentType: string } | null
  _count?: { views: number }
}

const toAnnouncement = ({
  media,
  _count,
  createdAt: _createdAt,
  ...announcement
}: AnnouncementRow): Announcement => ({
  ...announcement,
  media: media && {
    kind: getMediaKind(media.contentType) ?? 'imagem',
    url: `/api/comunicados/${announcement.id}/midia?v=${media.updatedAt.getTime()}`,
  },
  ...(_count && { viewCount: _count.views }),
})

export function createAnnouncementRepository(
  prisma: DatabaseClient,
): AnnouncementRepository {
  return {
    async listPending(userId, audiences, today) {
      const announcements = await prisma.announcement.findMany({
        where: {
          isActive: true,
          audience: { in: audiences },
          views: { none: { userId } },
          startsOn: { lte: today },
          OR: [{ endsOn: '' }, { endsOn: { gte: today } }],
        },
        orderBy: { createdAt: 'asc' },
        include: MEDIA_SUMMARY,
      })
      return announcements.map(toAnnouncement)
    },
    async listAll() {
      const announcements = await prisma.announcement.findMany({
        orderBy: { createdAt: 'desc' },
        include: { ...MEDIA_SUMMARY, _count: { select: { views: true } } },
      })
      return announcements.map(toAnnouncement)
    },
    findById: (id) => prisma.announcement.findUnique({ where: { id } }),
    findMedia: (id) =>
      prisma.announcementMedia.findUnique({
        where: { announcementId: id },
        include: { announcement: true },
      }),
    create: ({ media, ...data }) =>
      prisma.announcement.create({
        data: { ...data, ...(media && { media: { create: media } }) },
      }),
    async update(id, { media, ...data }) {
      if (media === null)
        await prisma.announcementMedia.deleteMany({
          where: { announcementId: id },
        })
      return prisma.announcement.update({
        where: { id },
        data: {
          ...data,
          ...(media && { media: { upsert: { create: media, update: media } } }),
        },
      })
    },
    delete: (id) => prisma.announcement.delete({ where: { id } }),
    clearViews: (announcementId) =>
      prisma.announcementView.deleteMany({ where: { announcementId } }),
    markAsSeen: (announcementId, userId) =>
      prisma.announcementView.upsert({
        where: { announcementId_userId: { announcementId, userId } },
        create: { announcementId, userId },
        update: {},
      }),
  }
}
