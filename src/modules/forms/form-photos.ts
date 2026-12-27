export const PHOTOS = [
  'anatomia',
  'auditorio',
  'clinica',
  'cozinha',
  'desenho',
  'eletronica',
  'enfermagem',
  'engenharia',
  'equipamento',
  'farmacia',
  'informatica-1',
  'informatica-2',
  'informatica-5',
  'informatica-8',
  'informatica-9',
  'microscopia',
  'odontologia',
  'quadra',
  'quimica',
  'sala',
  'viveiro',
]

const DEFAULT_PHOTO = 'sala'
const UPLOADED = /^enviada:([a-z0-9]+)$/

export const toUploadedPhoto = (id: string) => `enviada:${id}`
export const isPhoto = (photo: string) =>
  PHOTOS.includes(photo) || UPLOADED.test(photo)

export const getUploadedPhotoId = (photo?: string | null) =>
  UPLOADED.exec(photo ?? '')?.[1]

export function getPhotoUrl(photo?: string | null) {
  const uploadedId = getUploadedPhotoId(photo)
  return uploadedId
    ? `/api/fotos/${uploadedId}`
    : `/ambientes/${photo || DEFAULT_PHOTO}.jpg`
}

export const PHOTO_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]
export const MAX_PHOTO_SIZE_IN_BYTES = 5 * 1024 * 1024

interface UploadedFile {
  contentType: string | null
  size: number
}

export function getPhotoError({ contentType, size }: UploadedFile) {
  if (!contentType || !PHOTO_TYPES.includes(contentType))
    return 'Use uma foto PNG, JPG, GIF ou WebP'
  return size > MAX_PHOTO_SIZE_IN_BYTES ? 'A foto deve ter até 5 MB' : null
}
