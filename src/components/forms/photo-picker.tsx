import { ImagePlus, LoaderCircle } from 'lucide-react'
import Image from 'next/image'
import { type ReactNode, useState } from 'react'
import { FileInput } from '@/components/ui/file-dropzone'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { getPhotoUrl, PHOTO_TYPES, PHOTOS } from '@/modules/forms/form-photos'
import { useFileDrop } from '@/hooks/use-file-drop'
import { useUploadedPhotos } from '@/hooks/use-uploaded-photos'
import { cn } from '@/utils/cn'

interface PhotoGridProps {
  title: string
  photos: string[]
  getName: (photo: string, index: number) => string
  value?: string
  onChoose: (photo: string) => void
}

function PhotoGrid({
  title,
  photos,
  getName,
  value,
  onChoose,
}: PhotoGridProps) {
  return (
    <section aria-label={title}>
      <h3 className="mb-2 text-xs font-medium text-muted-foreground">
        {title}
      </h3>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((photo, index) => (
          <button
            key={photo}
            type="button"
            aria-label={getName(photo, index)}
            aria-pressed={photo === value}
            onClick={() => onChoose(photo)}
            className="relative aspect-[4/3] cursor-pointer overflow-hidden rounded-md outline-none ring-offset-2 ring-offset-popover hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-primary"
          >
            <Image
              fill
              sizes="90px"
              src={getPhotoUrl(photo)}
              alt=""
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </section>
  )
}

interface UploadAreaProps {
  isUploading: boolean
  onFile: (file: File) => void
}

function UploadArea({ isUploading, onFile }: UploadAreaProps) {
  const { isOver, dropProps } = useFileDrop(onFile)
  const Icon = isUploading ? LoaderCircle : ImagePlus

  return (
    <label
      {...dropProps}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input p-3 text-sm transition-colors hover:border-primary/60 hover:bg-primary/5 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50',
        isOver && 'border-primary bg-primary/10',
        isUploading && 'pointer-events-none opacity-70',
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          'size-5 shrink-0 text-primary',
          isUploading && 'animate-spin',
        )}
      />
      <span>
        <span className="block font-medium">
          {isUploading ? 'Enviando...' : 'Enviar sua imagem'}
        </span>
        <span className="block text-xs text-muted-foreground">
          Arraste ou clique. PNG, JPG, GIF ou WebP até 5 MB
        </span>
      </span>
      <FileInput
        accept={PHOTO_TYPES.join(',')}
        disabled={isUploading}
        onFile={onFile}
      />
    </label>
  )
}

interface PhotoPickerProps {
  label: string
  value?: string
  onChange: (photo: string) => void
  className?: string
  trigger?: ReactNode
}

export function PhotoPicker({
  label,
  value,
  onChange,
  className,
  trigger,
}: PhotoPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { photos, isUploading, load, upload } = useUploadedPhotos()

  function changeOpen(open: boolean) {
    setIsOpen(open)
    if (open) load()
  }

  function choose(photo: string) {
    onChange(photo)
    setIsOpen(false)
  }

  async function handleFile(file: File) {
    const photo = await upload(file)
    if (photo) choose(photo)
  }

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        {trigger ?? (
          <button
            type="button"
            aria-label={label}
            className={cn(
              'relative shrink-0 cursor-pointer overflow-hidden rounded-md border bg-muted outline-none transition-opacity hover:opacity-80 focus-visible:ring-[3px] focus-visible:ring-ring/50',
              className,
            )}
          >
            <Image
              fill
              sizes="240px"
              src={getPhotoUrl(value)}
              alt=""
              className="object-cover"
            />
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={12}
        className="flex max-h-[min(26rem,var(--radix-popover-content-available-height))] w-80 flex-col gap-4 overflow-y-auto rounded-xl p-3"
      >
        <UploadArea isUploading={isUploading} onFile={handleFile} />
        {photos.length > 0 && (
          <PhotoGrid
            title="Enviadas"
            photos={photos}
            getName={(_, index) => `Foto enviada ${index + 1}`}
            value={value}
            onChoose={choose}
          />
        )}
        <PhotoGrid
          title="Do portal"
          photos={PHOTOS}
          getName={(photo) => `Foto ${photo}`}
          value={value}
          onChoose={choose}
        />
      </PopoverContent>
    </Popover>
  )
}
