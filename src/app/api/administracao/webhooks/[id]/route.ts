import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readJson } from '@/server/http/read-body'

export const PUT = handleRoute<{ id: string }>(async (request, { params }) => {
  const admin = await requireApiAdmin()
  await container.updateWebhook(
    (await params).id,
    await readJson(request),
    admin,
  )
  return new Response(null, { status: 204 })
})

export const DELETE = handleRoute<{ id: string }>(async (_, { params }) => {
  const admin = await requireApiAdmin()
  await container.deleteWebhook((await params).id, admin)
  return new Response(null, { status: 204 })
})
