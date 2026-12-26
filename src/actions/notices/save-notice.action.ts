'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function saveNoticeAction(id: string | null, input: unknown) {
  return runAdminAction(async (admin) => {
    if (id === null) await container.createNotice(input, admin)
    else await container.updateNotice(readId(id), input, admin)
  })
}
