import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'
import { readJson } from '@/server/http/read-body'

export const PATCH = handleRoute<{ token: string }>(
  async (request, { params }) => {
    const user = await requireApiUser()
    return Response.json(
      await container.changeReservationStatus(
        (await params).token,
        await readJson(request),
        user,
      ),
    )
  },
)
