'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'

export async function listPhotosAction() {
  return runAdminAction(async () => container.listUploadedPhotos())
}
