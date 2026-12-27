'use server'

import { endSession } from '@/server/auth/session'
import { runAction } from '@/server/http/run-action'

export async function logoutAction() {
  return runAction(endSession)
}
