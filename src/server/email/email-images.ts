import type { EmailTemplate } from '@/schemas/email-template.schema'
import { getHtmlPhotoIds } from '@/modules/emails/email-html'
import { getImageAddress } from '@/modules/emails/email-images'
import { getUploadedPhotoId } from '@/modules/forms/form-photos'
import type { InlineImage } from '@/server/ports/mailer.port'
import type { PhotoRepository } from '@/server/ports/photo.repository.port'

type EmailContent = Pick<EmailTemplate, 'design' | 'html'>

const getUploadedIds = ({ design, html }: EmailContent) =>
  html !== null
    ? getHtmlPhotoIds(html)
    : [
        ...new Set(
          design.blocks.flatMap((block) =>
            block.type === 'image' ? (getUploadedPhotoId(block.src) ?? []) : [],
          ),
        ),
      ]

export async function loadImages(
  template: EmailContent,
  photos: Pick<PhotoRepository, 'findById'>,
  appUrl: string,
) {
  const ids = getUploadedIds(template)
  const found = await Promise.all(ids.map((id) => photos.findById(id)))
  const images: InlineImage[] = found.flatMap((photo, index) =>
    photo
      ? {
          id: ids[index],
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
