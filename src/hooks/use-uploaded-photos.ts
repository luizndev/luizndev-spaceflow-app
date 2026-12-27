import { getErrorFields, getErrorMessage } from '@/utils/errors'
import { useState } from 'react'
import { toast } from 'sonner'
import { getPhotoError } from '@/modules/forms/form-photos'
import { fetchUploadedPhotos, uploadPhoto } from '@/services/admin.service'

export function useUploadedPhotos() {
  const [photos, setPhotos] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)

  async function load() {
    try {
      setPhotos(await fetchUploadedPhotos())
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function upload(file: File) {
    const problem = getPhotoError({ contentType: file.type, size: file.size })
    if (problem) {
      toast.error(problem)
      return null
    }
    setIsUploading(true)
    try {
      return await uploadPhoto(file)
    } catch (error) {
      toast.error(getErrorFields(error).foto ?? getErrorMessage(error))
      return null
    } finally {
      setIsUploading(false)
    }
  }

  return { photos, isUploading, load, upload }
}

export type UploadedPhotos = ReturnType<typeof useUploadedPhotos>
