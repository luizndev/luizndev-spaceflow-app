'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function saveEmailTemplateAction(
  id: string | null,
  input: unknown,
) {
  return runAdminAction(async (admin) =>
    id === null
      ? container.createEmailTemplate(input, admin)
      : container.updateEmailTemplate(readId(id), input, admin),
  )
}
