import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute(
  async () =>
    new Response(
      JSON.stringify(
        await container.exportPersonalData(await requireApiUser()),
        null,
        2,
      ),
      {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition':
            'attachment; filename="meus-dados-spaceflow.json"',
          'Cache-Control': 'private, no-store',
        },
      },
    ),
  { limit: 'exportacao' },
)
