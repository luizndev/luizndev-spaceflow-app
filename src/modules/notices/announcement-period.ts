import { addDays } from '@/modules/reservations/reservation-dates'
import type { AnnouncementSchedule, Period } from '@/types/notice.types'

const NO_END = '9999-12-31'
const getEnd = ({ endsOn }: Period) => endsOn || NO_END

export const ANNOUNCEMENT_STATUS = {
  DESATIVADO: 'Desativado',
  ENCERRADO: 'Encerrado',
  AGENDADO: 'Agendado',
  NO_AR: 'No ar',
}
export type AnnouncementStatus = keyof typeof ANNOUNCEMENT_STATUS

export function getAnnouncementStatus(
  announcement: Omit<AnnouncementSchedule, 'audience'>,
  today: string,
): AnnouncementStatus {
  if (!announcement.isActive) return 'DESATIVADO'
  if (getEnd(announcement) < today) return 'ENCERRADO'
  return announcement.startsOn > today ? 'AGENDADO' : 'NO_AR'
}

const shareAudience = (
  one: AnnouncementSchedule,
  other: AnnouncementSchedule,
) =>
  one.audience === other.audience ||
  [one, other].some(({ audience }) => audience === 'TODOS')
const sharePeriod = (one: Period, other: Period) =>
  one.startsOn <= getEnd(other) && other.startsOn <= getEnd(one)
const canAppear = (announcement: AnnouncementSchedule, today: string) =>
  ['AGENDADO', 'NO_AR'].includes(getAnnouncementStatus(announcement, today))

export function findConflicts<T extends AnnouncementSchedule>(
  announcement: AnnouncementSchedule,
  others: T[],
  today: string,
): T[] {
  if (!canAppear(announcement, today)) return []
  return others.filter(
    (other) =>
      other.id !== announcement.id &&
      canAppear(other, today) &&
      shareAudience(announcement, other) &&
      sharePeriod(announcement, other),
  )
}

export function getReplacement(
  other: Period,
  { startsOn }: Period,
  today: string,
) {
  const isLater = startsOn > today && other.startsOn < startsOn
  return isLater ? { endsOn: addDays(startsOn, -1) } : { isActive: false }
}
