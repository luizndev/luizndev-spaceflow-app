import { requireApiAdmin } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readJson } from '@/server/http/read-body'

export const PUT = handleRoute(async (request) => {
  const admin = await requireApiAdmin()
  await container.setBoardActive(await readJson(request), admin)
  return new Response(null, { status: 204 })
})
