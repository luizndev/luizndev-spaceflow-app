import type { NamedFile } from '@/server/ports/stored-file.port'
import {
  getAttachmentKind,
  WRONG_ATTACHMENT,
} from '@/modules/files/attachments'
import { ValidationError } from '@/server/errors/app-error'
import { detectFileType } from './file-type'

function getContentType(fileName: string, content: Uint8Array) {
  const kind = getAttachmentKind(fileName)
  if (!kind) return null
  const { contentType, isImage, isOffice } = kind
  const detected = detectFileType(content)
  if (isImage) return detected?.startsWith('image/') ? detected : null
  return detected === (isOffice ? 'application/zip' : contentType)
    ? contentType
    : null
}

export async function readAttachment(
  file: File,
  fieldId: string,
): Promise<NamedFile> {
  const content = new Uint8Array(await file.arrayBuffer())
  const contentType = getContentType(file.name, content)
  if (!contentType) throw new ValidationError({ [fieldId]: WRONG_ATTACHMENT })
  return { fileName: file.name, contentType, content }
}
