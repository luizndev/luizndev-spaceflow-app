import { MAX_PHOTO_SIZE_IN_BYTES } from '@/domain/forms/form-photos'
import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readDataAndFile } from '@/server/http/read-body'

export const GET = handleRoute(async () => {
  await requireApiAdmin()
  return Response.json({ fotos: await container.listUploadedPhotos() })
})

export const POST = handleRoute(async (request) => {
  const admin = await requireApiAdmin()
  const { file } = await readDataAndFile(request, {
    maxFileSize: MAX_PHOTO_SIZE_IN_BYTES,
  })
  return Response.json(
    { foto: await container.uploadPhoto(file, admin) },
    { status: 201 },
  )
})
