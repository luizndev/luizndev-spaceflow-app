import { markAnnouncementAsSeenAction } from '@/actions/announcements/mark-announcement-as-seen.action'
import { callAction } from './call-action'

export const markAsSeen = (id: string) =>
  callAction(markAnnouncementAsSeenAction(id))
