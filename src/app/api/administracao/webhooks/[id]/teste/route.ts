import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const POST = handleRoute<{ id: string }>(async (_, { params }) => {
  const admin = await requireApiAdmin()
  return Response.json(await container.testWebhook((await params).id, admin))
})
