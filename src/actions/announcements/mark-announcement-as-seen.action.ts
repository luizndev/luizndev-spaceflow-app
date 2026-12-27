'use server'

import { container } from '@/server/container'
import { runUserAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function markAnnouncementAsSeenAction(id: string) {
  return runUserAction(async (user) =>
    container.markAnnouncementAsSeen(readId(id), user),
  )
}
