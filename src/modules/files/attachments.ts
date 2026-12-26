const MEGABYTE = 1024 * 1024
export const MAX_FILE_SIZE_IN_BYTES = 4 * MEGABYTE

const OFFICE = 'application/vnd.openxmlformats-officedocument.'
export interface AttachmentKind {
  label: string
  extensions: string[]
  contentType?: string
  isImage?: boolean
  isOffice?: boolean
}

const KINDS: AttachmentKind[] = [
  { label: 'PDF', extensions: ['pdf'], contentType: 'application/pdf' },
  {
    label: 'Imagem',
    extensions: ['png', 'jpg', 'jpeg', 'webp'],
    isImage: true,
  },
  {
    label: 'Word',
    extensions: ['docx'],
    contentType: `${OFFICE}wordprocessingml.document`,
    isOffice: true,
  },
  {
    label: 'Excel',
    extensions: ['xlsx'],
    contentType: `${OFFICE}spreadsheetml.sheet`,
    isOffice: true,
  },
  {
    label: 'PowerPoint',
    extensions: ['pptx'],
    contentType: `${OFFICE}presentationml.presentation`,
    isOffice: true,
  },
]

export const ATTACHMENT_ACCEPT = KINDS.flatMap(({ extensions }) =>
  extensions.map((extension) => `.${extension}`),
).join(',')
export const ATTACHMENT_HINT =
  'PDF, imagem, Word, Excel ou PowerPoint, até 4 MB'
export const WRONG_ATTACHMENT =
  'Anexe um PDF, uma imagem ou um arquivo do Word, Excel ou PowerPoint'

export function getAttachmentKind(fileName: string) {
  const extension = fileName.split('.').at(-1)?.toLowerCase() ?? ''
  return KINDS.find(({ extensions }) => extensions.includes(extension)) ?? null
}

export function getFileError(file: unknown) {
  if (
    !(file instanceof File) ||
    file.size === 0 ||
    !getAttachmentKind(file.name)
  )
    return WRONG_ATTACHMENT
  return file.size > MAX_FILE_SIZE_IN_BYTES
    ? 'O arquivo deve ter até 4 MB'
    : null
}

const NUMBER = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
export const formatFileSize = (bytes: number) =>
  bytes < MEGABYTE
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${NUMBER.format(bytes / MEGABYTE)} MB`
