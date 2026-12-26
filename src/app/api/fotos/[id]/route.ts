import { container } from '@/server/container'
import { AppError } from '@/server/errors/app-error'
import { handleRoute } from '@/server/http/handle-route'

export const GET = handleRoute<{ id: string }>(async (_, { params }) => {
  const photo = await container.photos.findById((await params).id)
  if (!photo) throw new AppError(404, 'Foto não encontrada')
  return new Response(photo.content, {
    headers: {
      'Content-Type': photo.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
})
