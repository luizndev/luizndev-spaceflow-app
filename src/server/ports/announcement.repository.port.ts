import type { Audience } from '@/domain/notices/notice.schema'
import type { Announcement } from '@/domain/notices/notice.types'
import type { StoredFile } from './stored-file.port'

export type AnnouncementRecord = Omit<Announcement, 'media' | 'viewCount'>
export type AnnouncementData = Omit<AnnouncementRecord, 'id'> & {
  media?: StoredFile | null
}

export interface AnnouncementFile extends StoredFile {
  announcement: AnnouncementRecord
}

export interface AnnouncementRepository {
  listPending(
    userId: string,
    audiences: Audience[],
    today: string,
  ): Promise<Announcement[]>
  listAll(): Promise<Announcement[]>
  findById(id: string): Promise<AnnouncementRecord | null>
  findMedia(id: string): Promise<AnnouncementFile | null>
  create(data: AnnouncementData): Promise<unknown>
  update(id: string, data: Partial<AnnouncementData>): Promise<unknown>
  delete(id: string): Promise<unknown>
  clearViews(id: string): Promise<unknown>
  markAsSeen(id: string, userId: string): Promise<unknown>
}
