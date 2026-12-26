'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function listDeliveriesAction(id: string) {
  return runAdminAction(async () => container.listWebhookDeliveries(readId(id)))
}
