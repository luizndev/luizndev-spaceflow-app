'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'

export async function sendTestEmailAction(input: unknown) {
  return runAdminAction(async (admin) => container.sendTestEmail(input, admin))
}
