'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function deleteAnnouncementAction(id: string) {
  return runAdminAction(async (admin) =>
    container.deleteAnnouncement(readId(id), admin),
  )
}
