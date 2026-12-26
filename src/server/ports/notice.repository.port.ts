import type { NoticeInput } from '@/domain/notices/notice.schema'
import type { Notice } from '@/domain/notices/notice.types'

export interface NoticeRecord extends Omit<
  NoticeInput,
  'publishOn' | 'expiresOn'
> {
  publishedAt: Date
  expiresAt: Date | null
}

export interface NoticeRepository {
  listActive(limit: number): Promise<Notice[]>
  listAll(): Promise<Notice[]>
  findById(id: string): Promise<(NoticeRecord & { id: string }) | null>
  create(data: NoticeRecord): Promise<unknown>
  update(id: string, data: NoticeRecord): Promise<unknown>
  delete(id: string): Promise<unknown>
  isBoardActive(): Promise<boolean>
  setBoardActive(isBoardActive: boolean): Promise<unknown>
}
