import type { EmailDesign } from '@/schemas/email-template.schema'
import { getImageAddress } from '@/modules/emails/email-images'
import { getUploadedPhotoId } from '@/modules/forms/form-photos'
import type { InlineImage } from '@/server/ports/mailer.port'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'

const getUploadedIds = ({ blocks }: EmailDesign) => [
  ...new Set(
    blocks.flatMap((block) =>
      block.type === 'image' ? (getUploadedPhotoId(block.src) ?? []) : [],
    ),
  ),
]

export async function loadImages(
  design: EmailDesign,
  photos: Pick<PhotoRepository, 'findById'>,
  appUrl: string,
) {
  const found = await Promise.all(
    getUploadedIds(design).map((id) => photos.findById(id)),
  )
  const images: InlineImage[] = found.flatMap((photo, index) =>
    photo
      ? {
          id: getUploadedIds(design)[index],
          content: photo.content,
          contentType: photo.contentType,
        }
      : [],
  )
  return {
    images,
    getImageUrl(src: string) {
      const id = getUploadedPhotoId(src)
      return id ? `cid:${id}` : getImageAddress(src, appUrl)
    },
  }
}
