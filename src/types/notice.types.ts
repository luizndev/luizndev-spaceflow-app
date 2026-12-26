import type { MediaKind } from '@/modules/notices/announcement-media'
import type { Audience, NoticeCategory } from '@/schemas/notice.schema'

export interface Notice {
  id: string
  category: NoticeCategory
  title: string
  description: string
  author: string
  isUrgent: boolean
  isActive: boolean
  publishedOn: string
  expiresOn: string
  isScheduled: boolean
  isExpired: boolean
}

export interface Period {
  startsOn: string
  endsOn: string
}

export interface AnnouncementSchedule extends Period {
  id?: string
  audience: Audience
  isActive: boolean
}

export interface AnnouncementMedia {
  kind: MediaKind
  url: string
}

export interface Announcement extends AnnouncementSchedule {
  id: string
  title: string
  description: string
  media: AnnouncementMedia | null
  viewCount?: number
}
