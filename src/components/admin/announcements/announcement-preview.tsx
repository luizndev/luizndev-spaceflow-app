import type { AnnouncementMedia as Media } from '@/domain/notices/notice.types'
import { RefreshCw, X } from 'lucide-react'
import {
  ANNOUNCEMENT_TEXT,
  ANNOUNCEMENT_TITLE,
} from '@/components/notices/announcement-content'
import { AnnouncementMedia } from '@/components/notices/announcement-media'
import { FileDropzone, FileInput } from '@/components/ui/file-dropzone'
import { MEDIA_TYPES } from '@/domain/notices/announcement-media'
import { useFileDrop } from '@/hooks/use-file-drop'
import { cn } from '@/lib/utils'

const ACCEPT = MEDIA_TYPES.join(',')
const HINT = 'Imagem ou GIF até 5 MB, vídeo MP4 ou WebM até 20 MB'
const CHIP =
  'flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-black/55 px-3 text-xs font-medium text-white outline-none transition-colors hover:bg-black/75 focus-visible:ring-[3px] focus-visible:ring-white/70 has-focus-visible:ring-[3px] has-focus-visible:ring-white/70 [&_svg]:size-3.5'

interface ChosenMediaProps {
  media: Media
  onFile: (file: File) => void
  onRemove: () => void
}

function ChosenMedia({ media, onFile, onRemove }: ChosenMediaProps) {
  const { isOver, dropProps } = useFileDrop(onFile)

  return (
    <div {...dropProps} className={cn('relative', isOver && 'opacity-50')}>
      <AnnouncementMedia {...media} />
      <div className="absolute right-3 top-3 flex gap-2">
        <label className={CHIP}>
          <RefreshCw aria-hidden="true" /> Trocar
          <FileInput accept={ACCEPT} onFile={onFile} />
        </label>
        <button type="button" onClick={onRemove} className={CHIP}>
          <X aria-hidden="true" /> Tirar
        </button>
      </div>
    </div>
  )
}

interface AnnouncementPreviewProps extends Omit<ChosenMediaProps, 'media'> {
  title: string
  description: string
  media: Media | null
  error?: string
}

export function AnnouncementPreview({
  title,
  description,
  media,
  error,
  onFile,
  onRemove,
}: AnnouncementPreviewProps) {
  return (
    <section
      aria-label="Prévia"
      className="flex min-w-0 flex-col gap-3 bg-muted/60 p-5 sm:p-6 md:justify-center"
    >
      <p className="text-xs font-medium text-muted-foreground">
        Como a pessoa vê
      </p>
      <div className="overflow-hidden rounded-xl border bg-background shadow-sm">
        {media ? (
          <ChosenMedia media={media} onFile={onFile} onRemove={onRemove} />
        ) : (
          <FileDropzone
            id="media"
            accept={ACCEPT}
            hint={HINT}
            error={error}
            onFile={onFile}
            className="m-3 aspect-video"
          />
        )}
        {error && <p className="px-5 pt-3 text-sm text-red-500">{error}</p>}
        <div className="flex flex-col gap-2 p-5">
          <p
            className={cn(
              ANNOUNCEMENT_TITLE,
              'break-words text-xl',
              !title && 'text-muted-foreground/60',
            )}
          >
            {title || 'Título do comunicado'}
          </p>
          <p
            className={cn(
              ANNOUNCEMENT_TEXT,
              'break-words text-sm',
              !description && 'text-muted-foreground/60',
            )}
          >
            {description || 'O texto aparece aqui.'}
          </p>
          <p
            aria-hidden="true"
            className="mt-3 rounded-lg bg-primary py-2 text-center text-sm font-semibold text-primary-foreground"
          >
            Entendi
          </p>
        </div>
      </div>
    </section>
  )
}
