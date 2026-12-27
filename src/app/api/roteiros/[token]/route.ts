import { canManageForm } from '@/modules/auth/permissions'
import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { AppError } from '@/server/errors/app-error'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute<{ token: string }>(async (_, { params }) => {
  const user = await requireApiUser()
  const script = await container.reservations.findScript((await params).token)
  const canRead =
    script &&
    (script.reservation.userId === user.id ||
      canManageForm(user, script.reservation.formId))

  if (!canRead) throw new AppError(404, 'Arquivo não encontrado')

  return new Response(script.content, {
    headers: {
      'Content-Type': script.contentType,
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(script.fileName)}`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
})
