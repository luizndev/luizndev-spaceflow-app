import { MAX_MEDIA_SIZE_IN_BYTES } from '@/domain/notices/announcement-media'
import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readDataAndFile } from '@/server/http/read-body'

export const PUT = handleRoute<{ id: string }>(async (request, { params }) => {
  const admin = await requireApiAdmin()
  const { data, file } = await readDataAndFile(request, {
    maxFileSize: MAX_MEDIA_SIZE_IN_BYTES,
  })
  await container.updateAnnouncement((await params).id, data, file, admin)
  return new Response(null, { status: 204 })
})

export const DELETE = handleRoute<{ id: string }>(async (_, { params }) => {
  const admin = await requireApiAdmin()
  await container.deleteAnnouncement((await params).id, admin)
  return new Response(null, { status: 204 })
})
