'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'

export async function saveInviteAction(input: unknown) {
  return runAdminAction(async (admin) => container.saveInvite(input, admin))
}
