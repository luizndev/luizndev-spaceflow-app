import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readJson } from '@/server/http/read-body'

export const PUT = handleRoute<{ id: string }>(async (request, { params }) => {
  const admin = await requireApiAdmin()
  return Response.json(
    await container.setUserAccess(
      (await params).id,
      await readJson(request),
      admin,
    ),
  )
})
