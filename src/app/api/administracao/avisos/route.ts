import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readJson } from '@/server/http/read-body'

export const POST = handleRoute(async (request) => {
  const admin = await requireApiAdmin()
  const result = await container.createNotice(await readJson(request), admin)
  return Response.json(result ?? {}, { status: 201 })
})
