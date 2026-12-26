import { type DragEvent, useState } from 'react'

export function useFileDrop(onFile: (file: File) => void) {
  const [isOver, setIsOver] = useState(false)

  return {
    isOver,
    dropProps: {
      onDragOver(event: DragEvent<HTMLElement>) {
        event.preventDefault()
        setIsOver(true)
      },
      onDragLeave(event: DragEvent<HTMLElement>) {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setIsOver(false)
      },
      onDrop(event: DragEvent<HTMLElement>) {
        event.preventDefault()
        setIsOver(false)
        const [file] = event.dataTransfer.files
        if (file) onFile(file)
      },
    },
  }
}
