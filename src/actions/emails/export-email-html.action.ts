'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'

export async function exportEmailHtmlAction(input: unknown) {
  return runAdminAction(async () => container.exportEmailHtml(input))
}
