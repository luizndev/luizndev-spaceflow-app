import type {
  Announcement,
  AnnouncementMedia,
  AnnouncementSchedule,
} from '@/domain/notices/notice.types'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  getMediaError,
  getMediaKind,
} from '@/domain/notices/announcement-media'
import { findConflicts } from '@/domain/notices/announcement-period'
import {
  type AnnouncementInput,
  announcementSchema,
} from '@/domain/notices/notice.schema'
import { getToday } from '@/domain/reservations/reservation-dates'
import { saveAnnouncement } from '@/services/admin.service'
import { useAdminForm } from './use-admin-form'
import { useFileUrl } from './use-file-url'

const NEW_ANNOUNCEMENT: AnnouncementInput = {
  title: '',
  description: '',
  audience: 'TODOS',
  startsOn: '',
  endsOn: '',
  isActive: true,
  removeMedia: false,
  showAgain: false,
  onConflict: '',
}

export const toAnnouncementValues = ({
  title,
  description,
  audience,
  startsOn,
  endsOn,
  isActive,
}: Announcement): AnnouncementInput => ({
  ...NEW_ANNOUNCEMENT,
  title,
  description,
  audience,
  startsOn,
  endsOn,
  isActive,
})

function requireChoice(
  conflicts: AnnouncementSchedule[],
  { onConflict }: AnnouncementInput,
) {
  if (conflicts.length === 0 || onConflict) return
  const message = 'Escolha o que fazer com o comunicado do mesmo período'
  throw Object.assign(new Error(message), { fields: { onConflict: message } })
}

interface AnnouncementFormOptions {
  announcement?: Announcement | null
  others: Announcement[]
  onSaved: () => void
}

export function useAnnouncementForm({
  announcement,
  others,
  onSaved,
}: AnnouncementFormOptions) {
  const today = getToday()
  const [file, setFile] = useState<File | null>(null)
  const fileUrl = useFileUrl(file)

  const form = useAdminForm({
    initialValues: announcement
      ? toAnnouncementValues(announcement)
      : NEW_ANNOUNCEMENT,
    schema: announcementSchema,
    save: (values) => {
      requireChoice(conflicts, values)
      return saveAnnouncement(announcement?.id, values, file)
    },
    successMessage: 'Comunicado salvo',
    onSaved,
  })
  const { values, setValues } = form
  const conflicts = findConflicts(
    { ...values, id: announcement?.id },
    others,
    today,
  )
  const savedMedia = values.removeMedia ? null : (announcement?.media ?? null)

  function getMedia(): AnnouncementMedia | null {
    if (!file) return savedMedia
    const kind = getMediaKind(file.type)
    return fileUrl && kind ? { kind, url: fileUrl } : null
  }

  function chooseFile(chosen: File) {
    const error = getMediaError({ contentType: chosen.type, size: chosen.size })
    if (error) {
      toast.error(error)
      return
    }
    setFile(chosen)
  }

  function removeMedia() {
    setFile(null)
    setValues({ removeMedia: true })
  }

  return {
    ...form,
    today,
    conflicts,
    media: getMedia(),
    chooseFile,
    removeMedia,
  }
}

export type AnnouncementFormState = ReturnType<typeof useAnnouncementForm>
