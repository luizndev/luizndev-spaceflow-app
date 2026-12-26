import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { createFileResponse } from '@/server/http/byte-range'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute<{ id: string }>(async (request, { params }) => {
  const user = await requireApiUser()
  const { content, contentType } = await container.getAnnouncementMedia(
    (await params).id,
    user,
  )
  return createFileResponse(content, request.headers.get('range'), {
    'Content-Type': contentType,
    'Cache-Control': 'private, no-cache',
  })
})
