'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function saveShiftAction(id: string | null, input: unknown) {
  return runAdminAction(async (admin) => {
    if (id === null) await container.createShift(input, admin)
    else await container.updateShift(readId(id), input, admin)
  })
}
