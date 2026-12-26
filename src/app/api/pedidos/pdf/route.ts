import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute(
  async (request) => {
    const user = await requireApiUser()
    const { content, fileName } = await container.exportReservations(
      new URL(request.url).searchParams.getAll('codigo'),
      user,
    )
    return new Response(content, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  },
  { limit: 'exportacao' },
)
