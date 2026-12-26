import { getPhotoUrl } from '@/modules/forms/form-photos'

export const isExternalImage = (src: string) => src.startsWith('https://')

export const getImageAddress = (src: string, appUrl = '') =>
  isExternalImage(src) ? src : `${appUrl}${getPhotoUrl(src)}`
