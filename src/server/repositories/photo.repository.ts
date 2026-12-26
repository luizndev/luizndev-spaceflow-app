import type { DatabaseClient } from '@/server/database/prisma'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'

export const createPhotoRepository = (
  prisma: DatabaseClient,
): PhotoRepository => ({
  create: (photo) => prisma.photo.create({ data: photo, select: { id: true } }),
  findById: (id) => prisma.photo.findUnique({ where: { id } }),
  async listIds() {
    const photos = await prisma.photo.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    })
    return photos.map(({ id }) => id)
  },
})
