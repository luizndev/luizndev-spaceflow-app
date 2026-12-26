import type { Announcement } from '@/domain/notices/notice.types'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { AnnouncementMedia } from './announcement-media'

export const ANNOUNCEMENT_TITLE =
  'text-2xl font-medium leading-tight tracking-[-0.03em]'
export const ANNOUNCEMENT_TEXT =
  'whitespace-pre-line text-[0.9375rem] leading-relaxed text-muted-foreground'

export function AnnouncementContent({
  title,
  description,
  media,
}: Pick<Announcement, 'title' | 'description' | 'media'>) {
  return (
    <>
      {media && (
        <AnnouncementMedia {...media} className="-mx-6 -mt-6 rounded-t-xl" />
      )}
      <div className="flex flex-col gap-2">
        <DialogTitle className={ANNOUNCEMENT_TITLE}>{title}</DialogTitle>
        <DialogDescription className={ANNOUNCEMENT_TEXT}>
          {description}
        </DialogDescription>
      </div>
    </>
  )
}
