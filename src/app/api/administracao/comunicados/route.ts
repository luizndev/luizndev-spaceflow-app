import { MAX_MEDIA_SIZE_IN_BYTES } from '@/modules/notices/announcement-media'
import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readDataAndFile } from '@/server/http/read-body'

export const POST = handleRoute(async (request) => {
  const admin = await requireApiAdmin()
  const { data, file } = await readDataAndFile(request, {
    maxFileSize: MAX_MEDIA_SIZE_IN_BYTES,
  })
  await container.createAnnouncement(data, file, admin)
  return new Response(null, { status: 204 })
})
