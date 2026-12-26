'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function saveFormAction(id: string | null, input: unknown) {
  return runAdminAction(async (admin) => {
    if (id === null) await container.createForm(input, admin)
    else await container.updateForm(readId(id), input, admin)
  })
}
