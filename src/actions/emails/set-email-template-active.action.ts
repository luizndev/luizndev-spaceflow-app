'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'
import { readId } from '@/server/validation/parse-input'

export async function setEmailTemplateActiveAction(
  id: string,
  isActive: boolean,
) {
  return runAdminAction(async (admin) =>
    container.setEmailTemplateActive(readId(id), isActive === true, admin),
  )
}
