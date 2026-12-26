'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'

export async function previewEmailTemplateAction(input: unknown) {
  return runAdminAction(async () => container.previewEmailTemplate(input))
}
