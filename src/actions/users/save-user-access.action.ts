'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function saveUserAccessAction(id: string, input: unknown) {
  return runAdminAction(async (admin) =>
    container.setUserAccess(readId(id), input, admin),
  )
}
