'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function saveWebhookAction(id: string | null, input: unknown) {
  return runAdminAction(async (admin) => {
    if (id === null) await container.createWebhook(input, admin)
    else await container.updateWebhook(readId(id), input, admin)
  })
}
