import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const POST = handleRoute<{ id: string }>(async (_, { params }) => {
  const user = await requireApiUser()
  await container.markAnnouncementAsSeen((await params).id, user)
  return new Response(null, { status: 204 })
})
