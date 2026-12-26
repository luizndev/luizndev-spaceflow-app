import { endSession } from '@/server/auth/session'
import { handleRoute } from '@/server/http/handle-route'

export const POST = handleRoute(async () => {
  await endSession()
  return new Response(null, { status: 204 })
})
