import {
  File as FileIcon,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  type LucideIcon,
  Presentation,
  X,
} from 'lucide-react'
import Image from 'next/image'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { FileDropzone } from '@/components/ui/file-dropzone'
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_HINT,
  type AttachmentKind,
  formatFileSize,
  getAttachmentKind,
  getFileError,
} from '@/modules/files/attachments'
import { useFileUrl } from '@/hooks/use-file-url'
import { Field } from '@/components/forms/form-field'

const ICONS: Record<string, LucideIcon> = {
  PDF: FileText,
  Imagem: ImageIcon,
  Word: FileText,
  Excel: FileSpreadsheet,
  PowerPoint: Presentation,
}

interface FileThumbnailProps {
  file: File
  kind: AttachmentKind | null
}

function FileThumbnail({ file, kind }: FileThumbnailProps) {
  const url = useFileUrl(kind?.isImage ? file : null)
  const Icon = ICONS[kind?.label ?? ''] ?? FileIcon

  return (
    <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary/10 text-primary">
      {url ? (
        <Image fill unoptimized src={url} alt="" className="object-cover" />
      ) : (
        <Icon aria-hidden="true" className="size-6" />
      )}
    </span>
  )
}

interface ChosenFileProps {
  file: File
  onRemove: () => void
}

function ChosenFile({ file, onRemove }: ChosenFileProps) {
  const kind = getAttachmentKind(file.name)

  return (
    <div className="flex items-center gap-3 rounded-lg border p-2.5">
      <FileThumbnail file={file} kind={kind} />
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{file.name}</p>
        <p className="text-xs text-muted-foreground">
          {kind?.label} · {formatFileSize(file.size)}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Tirar ${file.name}`}
        onClick={onRemove}
        className="shrink-0 cursor-pointer rounded-full text-muted-foreground"
      >
        <X />
      </Button>
    </div>
  )
}

interface AttachmentFieldProps {
  id: string
  label: string
  value: File | null
  error?: string
  onChange: (file: File | null) => void
}

export function AttachmentField({
  id,
  label,
  value,
  error,
  onChange,
}: AttachmentFieldProps) {
  function choose(file: File) {
    const problem = getFileError(file)
    if (problem) toast.error(problem)
    else onChange(file)
  }

  return (
    <Field id={id} label={label} error={error}>
      <FileDropzone
        id={id}
        accept={ATTACHMENT_ACCEPT}
        hint={ATTACHMENT_HINT}
        error={error}
        onFile={choose}
      />
      {value && <ChosenFile file={value} onRemove={() => onChange(null)} />}
    </Field>
  )
}
