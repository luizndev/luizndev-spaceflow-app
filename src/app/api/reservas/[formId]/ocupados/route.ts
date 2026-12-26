import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute<{ formId: string }>(
  async (request, { params }) => {
    await requireApiUser()
    const input = Object.fromEntries(new URL(request.url).searchParams)
    return Response.json(
      await container.listBusyRooms((await params).formId, input),
      {
        headers: { 'Cache-Control': 'no-store' },
      },
    )
  },
)
