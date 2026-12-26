import { useDraggable } from '@dnd-kit/core'
import {
  BLOCK_LABELS,
  type BlockType,
} from '@/constants/email-options.constants'
import { getTrigger } from '@/constants/email-triggers.constants'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import { cn } from '@/utils/cn'
import { keysOf } from '@/utils/object'
import { BLOCK_ICONS } from './block-icons'

export const NEW_BLOCK = 'new:'

export function BlockTile({ type }: { type: BlockType }) {
  const Icon = BLOCK_ICONS[type]
  return (
    <>
      <Icon aria-hidden="true" className="size-5 text-primary" />
      <span className="text-center text-[0.6875rem] leading-tight">
        {BLOCK_LABELS[type]}
      </span>
    </>
  )
}

export const TILE =
  'flex h-[4.25rem] w-20 shrink-0 cursor-grab touch-none flex-col items-center justify-center gap-1.5 rounded-lg border bg-card px-1 shadow-xs outline-none transition-[border-color,box-shadow] hover:border-primary/60 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50'

function PaletteItem({ type, onAdd }: { type: BlockType; onAdd: () => void }) {
  const { listeners, setNodeRef, isDragging } = useDraggable({
    id: `${NEW_BLOCK}${type}`,
  })
  return (
    <button
      ref={setNodeRef}
      type="button"
      aria-label={`Adicionar ${BLOCK_LABELS[type]}`}
      onClick={onAdd}
      onPointerDown={(event) => listeners?.onPointerDown(event)}
      className={cn(TILE, isDragging && 'opacity-40')}
    >
      <BlockTile type={type} />
    </button>
  )
}

export function BlockPalette({
  editor: { template, addBlock },
}: {
  editor: EmailEditorState
}) {
  const { hasReservation } = getTrigger(template.trigger)
  return (
    <section
      aria-label="Blocos"
      className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:flex-col lg:overflow-y-auto lg:pb-0"
    >
      {keysOf(BLOCK_LABELS)
        .filter((type) => hasReservation || type !== 'answers')
        .map((type) => (
          <PaletteItem key={type} type={type} onAdd={() => addBlock(type)} />
        ))}
    </section>
  )
}
