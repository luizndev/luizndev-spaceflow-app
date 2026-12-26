'use server'

import { endSession } from '@/server/auth/session'
import { container } from '@/server/container'
import { runUserAction } from '@/server/http/run-action'

export async function deleteAccountAction() {
  return runUserAction(async (user) => {
    await container.deleteAccount(user)
    await endSession()
  })
}
