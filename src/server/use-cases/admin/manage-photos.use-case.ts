import type { Person } from '@/domain/auth/user.types'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'
import type { Transaction } from '@/server/ports/repositories.port'
import { getPhotoError, toUploadedPhoto } from '@/domain/forms/form-photos'
import { ValidationError } from '@/server/errors/app-error'
import { detectFileType } from '@/server/files/file-type'

interface Dependencies {
  photos: PhotoRepository
  transaction: Transaction
}

export function createPhotoUseCases({ photos, transaction }: Dependencies) {
  return {
    listUploadedPhotos: async () =>
      (await photos.listIds()).map(toUploadedPhoto),

    async uploadPhoto(file: File | null, admin: Person) {
      const content = file
        ? new Uint8Array(await file.arrayBuffer())
        : new Uint8Array()
      const contentType = detectFileType(content)
      const error = getPhotoError({ contentType, size: content.byteLength })
      if (error || !contentType || !file)
        throw new ValidationError({ foto: error ?? 'Escolha uma foto' })

      return transaction(async (repositories) => {
        const { id } = await repositories.photos.create({
          content,
          contentType,
        })
        await repositories.audit.record({
          actor: admin,
          action: 'FOTO_ENVIADA',
          target: file.name,
        })
        return toUploadedPhoto(id)
      })
    },
  }
}
