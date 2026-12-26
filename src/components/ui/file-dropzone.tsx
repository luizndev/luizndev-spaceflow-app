import type { ChangeEvent, ComponentProps } from 'react'
import { CloudUpload } from 'lucide-react'
import { useFileDrop } from '@/hooks/use-file-drop'
import { cn } from '@/lib/utils'

interface FileInputProps extends ComponentProps<'input'> {
  onFile: (file: File) => void
}

export function FileInput({ onFile, ...props }: FileInputProps) {
  function handleChange({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0]
    target.value = ''
    if (file) onFile(file)
  }

  return (
    <input type="file" onChange={handleChange} className="sr-only" {...props} />
  )
}

interface FileDropzoneProps {
  id?: string
  accept: string
  hint: string
  error?: string
  onFile: (file: File) => void
  className?: string
}

export function FileDropzone({
  id,
  accept,
  hint,
  error,
  onFile,
  className,
}: FileDropzoneProps) {
  const { isOver, dropProps } = useFileDrop(onFile)

  return (
    <label
      {...dropProps}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input px-4 py-7 text-center text-sm transition-colors hover:border-primary/60 hover:bg-primary/5 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50',
        error && 'border-red-500',
        isOver && 'border-primary bg-primary/10',
        className,
      )}
    >
      <CloudUpload
        aria-hidden="true"
        className={cn(
          'mb-1 size-7 text-muted-foreground',
          isOver && 'text-primary',
        )}
      />
      <span>
        Arraste o arquivo ou{' '}
        <span className="font-medium text-primary">clique para escolher</span>
      </span>
      <span className="text-xs text-muted-foreground">{hint}</span>
      <FileInput
        id={id}
        accept={accept}
        aria-invalid={Boolean(error)}
        onFile={onFile}
      />
    </label>
  )
}
