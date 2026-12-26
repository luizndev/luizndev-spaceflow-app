'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function deleteEmailTemplateAction(id: string) {
  return runAdminAction(async (admin) =>
    container.deleteEmailTemplate(readId(id), admin),
  )
}
