'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'

export async function setBoardActiveAction(isActive: boolean) {
  return runAdminAction(async (admin) =>
    container.setBoardActive({ isActive }, admin),
  )
}
