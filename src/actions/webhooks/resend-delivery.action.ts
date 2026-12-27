'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function resendDeliveryAction(id: string, deliveryId: string) {
  return runAdminAction(async () =>
    container.resendWebhookDelivery(readId(id), readId(deliveryId)),
  )
}
