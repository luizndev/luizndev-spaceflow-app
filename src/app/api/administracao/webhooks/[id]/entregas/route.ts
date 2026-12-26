import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute<{ id: string }>(async (_, { params }) => {
  await requireApiAdmin()
  return Response.json({
    entregas: await container.listWebhookDeliveries((await params).id),
  })
})
