import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDown, ArrowUp, Copy, GripVertical, Trash2 } from 'lucide-react'
import type { KeyboardEvent, MouseEvent } from 'react'
import {
  EmailBlockView,
  type TextSlot,
} from '@/components/emails/email-block-view'
import type { EmailRenderer } from '@/components/emails/email-renderer'
import { IconButton } from '@/components/ui/icon-button'
import { BLOCK_LABELS } from '@/constants/email-options.constants'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import { isTextBlock } from '@/modules/emails/email-blocks'
import type { EmailBlock, RichText } from '@/schemas/email-template.schema'
import { cn } from '@/utils/cn'
import { TextEditor } from './text-editor'

const TOOL = 'size-7 rounded-md'
const SLOT_LABELS: Record<TextSlot, string> = {
  content: 'Texto do bloco',
  left: 'Coluna da esquerda',
  right: 'Coluna da direita',
}

const getCorners = (isFirst: boolean, isLast: boolean, radius: number) => {
  const top = isFirst ? radius : 0
  const bottom = isLast ? radius : 0
  return { borderRadius: `${top}px ${top}px ${bottom}px ${bottom}px` }
}

interface CanvasBlockProps {
  editor: EmailEditorState
  block: EmailBlock
  index: number
  renderer: EmailRenderer
  dropSide: 'before' | 'after' | null
}

export function CanvasBlock({
  editor,
  block,
  index,
  renderer,
  dropSide,
}: CanvasBlockProps) {
  const { id, type } = block
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })
  const label = BLOCK_LABELS[type]
  const isSelected = editor.selected?.id === id
  const isLast = index === editor.design.blocks.length - 1

  function select(event: MouseEvent) {
    event.stopPropagation()
    editor.select(id, { x: event.clientX, y: event.clientY })
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter') {
      event.preventDefault()
      editor.select(id)
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      editor.removeBlock(id)
    }
  }

  const renderText = (slot: TextSlot) => (
    <TextEditor
      label={SLOT_LABELS[slot]}
      content={(block as unknown as Record<TextSlot, RichText>)[slot]}
      groups={editor.variableGroups}
      clickPoint={editor.clickPoint}
      onActivate={editor.setTextEditor}
      onChange={(content) => editor.updateBlock(id, { [slot]: content })}
    />
  )

  return (
    <div
      ref={setNodeRef}
      role="group"
      tabIndex={0}
      aria-label={`Bloco ${index + 1}: ${label}`}
      data-selected={isSelected}
      onClick={select}
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest('a')) event.preventDefault()
      }}
      onKeyDown={handleKeyDown}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'group/block relative outline-none before:pointer-events-none before:absolute before:inset-0 before:z-10 before:border-2 before:border-transparent hover:before:border-primary/35 focus-visible:before:border-primary/60 data-[selected=true]:before:border-primary',
        isSelected && 'z-20',
        !isSelected && 'cursor-pointer',
        isDragging && 'z-30 opacity-60',
      )}
    >
      {dropSide && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-x-0 z-30 h-1 rounded-full bg-primary',
            dropSide === 'before' ? '-top-0.5' : '-bottom-0.5',
          )}
        />
      )}
      {isSelected && (
        <div
          role="toolbar"
          aria-label={`Ações do bloco ${label}`}
          onClick={(event) => event.stopPropagation()}
          className="absolute -top-9 right-1 z-30 flex items-center rounded-lg border bg-card p-0.5 text-foreground shadow-md"
        >
          <IconButton
            {...attributes}
            {...listeners}
            ref={setActivatorNodeRef}
            label="Arrastar bloco"
            Icon={GripVertical}
            side="top"
            className={cn(TOOL, 'cursor-grab touch-none')}
          />
          <IconButton
            label="Subir bloco"
            Icon={ArrowUp}
            side="top"
            disabled={index === 0}
            onClick={() => editor.shiftBlock(id, -1)}
            className={TOOL}
          />
          <IconButton
            label="Descer bloco"
            Icon={ArrowDown}
            side="top"
            disabled={isLast}
            onClick={() => editor.shiftBlock(id, 1)}
            className={TOOL}
          />
          <IconButton
            label="Duplicar bloco"
            Icon={Copy}
            side="top"
            onClick={() => editor.duplicateBlock(id)}
            className={TOOL}
          />
          <IconButton
            label="Excluir bloco"
            Icon={Trash2}
            side="top"
            onClick={() => editor.removeBlock(id)}
            className={TOOL}
          />
        </div>
      )}
      <div
        className="overflow-hidden"
        style={getCorners(index === 0, isLast, renderer.theme.radius)}
      >
        <EmailBlockView
          block={block}
          renderer={renderer}
          renderText={isSelected && isTextBlock(block) ? renderText : undefined}
        />
      </div>
    </div>
  )
}
