'use server'

import { container } from '@/server/container'
import { runAdminAction } from '@/server/http/run-action'

export async function uploadPhotoAction(file: File) {
  return runAdminAction(async (admin) =>
    container.uploadPhoto(file instanceof File ? file : null, admin),
  )
}
