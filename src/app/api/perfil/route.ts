import { endSession, requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const DELETE = handleRoute(async () => {
  await container.deleteAccount(await requireApiUser())
  await endSession()
  return new Response(null, { status: 204 })
})
