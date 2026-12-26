import { requireApiUser } from '@/server/auth/session'
import { container } from '@/server/container'
import { AppError } from '@/server/errors/app-error'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute(async () => {
  const user = await requireApiUser()
  const photo = await container.users.findPhoto(user.id)
  if (!photo) throw new AppError(404, 'Foto não encontrada')

  return new Response(photo.content, {
    headers: {
      'Content-Type': photo.contentType,
      'Cache-Control': 'private, no-cache',
      'X-Content-Type-Options': 'nosniff',
    },
  })
})
