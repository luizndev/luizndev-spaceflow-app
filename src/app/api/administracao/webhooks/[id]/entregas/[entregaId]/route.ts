import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const POST = handleRoute<{ id: string; entregaId: string }>(
  async (_, { params }) => {
    await requireApiAdmin()
    const { id, entregaId } = await params
    return Response.json(await container.resendWebhookDelivery(id, entregaId))
  },
)
