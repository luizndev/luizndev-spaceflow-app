import { keysOf } from '@/utils/object'

const MEGABYTE = 1024 * 1024

interface MediaRule {
  types: string[]
  maxSize: number
  sizeError: string
}

export type MediaKind = 'imagem' | 'video'

const KINDS: Record<MediaKind, MediaRule> = {
  imagem: {
    types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
    maxSize: 5 * MEGABYTE,
    sizeError: 'A imagem deve ter até 5 MB',
  },
  video: {
    types: ['video/mp4', 'video/webm'],
    maxSize: 20 * MEGABYTE,
    sizeError: 'O vídeo deve ter até 20 MB',
  },
}

export const MEDIA_TYPES = Object.values(KINDS).flatMap(({ types }) => types)
export const MAX_MEDIA_SIZE_IN_BYTES = KINDS.video.maxSize

export const getMediaKind = (contentType: string | null) =>
  keysOf(KINDS).find(
    (kind) => contentType !== null && KINDS[kind].types.includes(contentType),
  ) ?? null

export function getMediaError({
  contentType,
  size,
}: {
  contentType: string | null
  size: number
}) {
  const kind = getMediaKind(contentType)
  if (!kind)
    return 'Use uma imagem PNG, JPG, WebP ou GIF, ou um vídeo MP4 ou WebM'
  return size > KINDS[kind].maxSize ? KINDS[kind].sizeError : null
}
