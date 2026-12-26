'use client'

import {
  closestCenter,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  type DragMoveEvent,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { Content, List, Root, Trigger } from '@radix-ui/react-tabs'
import { type KeyboardEvent, useState } from 'react'
import type { BlockType } from '@/constants/email-options.constants'
import { type EmailPanel, useEmailEditor } from '@/hooks/use-email-editor'
import type { TemplateForm } from '@/modules/emails/email-variables'
import type { EmailTemplate } from '@/schemas/email-template.schema'
import { cn } from '@/utils/cn'
import { BlockPalette, BlockTile, NEW_BLOCK, TILE } from './block-palette'
import { BlockSettings } from './block-settings'
import { EditorBar } from './editor-bar'
import { CANVAS_ID, type DropTarget, EmailCanvas } from './email-canvas'
import { HtmlEditor } from './html-editor'
import { HtmlResult } from './html-result'
import { PreviewDialog } from './preview-dialog'
import { SendingSettings } from './sending-settings'
import { StyleSettings } from './style-settings'
import { TextToolbar } from './text-toolbar'

const HTML_PANELS: { value: EmailPanel; label: string }[] = [
  { value: 'result', label: 'Resultado' },
  { value: 'sending', label: 'Envio' },
]
const BLOCK_PANELS: { value: EmailPanel; label: string }[] = [
  { value: 'sending', label: 'Envio' },
  { value: 'block', label: 'Bloco' },
  { value: 'style', label: 'Visual' },
]
const TAB =
  'flex-1 cursor-pointer rounded-md py-1.5 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs'

const getNewType = (id: unknown) =>
  String(id).startsWith(NEW_BLOCK)
    ? (String(id).slice(NEW_BLOCK.length) as BlockType)
    : null

const detectCollision: CollisionDetection = (args) => {
  if (!getNewType(args.active.id))
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter(
        ({ id }) => id !== CANVAS_ID,
      ),
    })
  const under = pointerWithin(args)
  const block = under.find(({ id }) => id !== CANVAS_ID)
  return block ? [block] : under
}

function getDropTarget({
  active,
  over,
  activatorEvent,
  delta,
}: DragMoveEvent): DropTarget | null {
  if (!over || over.id === CANVAS_ID || !getNewType(active.id)) return null
  const y = (activatorEvent as PointerEvent).clientY + delta.y
  const middle = over.rect.top + over.rect.height / 2
  return { id: String(over.id), side: y < middle ? 'before' : 'after' }
}

interface EmailEditorProps {
  id: string | null
  template: EmailTemplate
  forms: TemplateForm[]
}

export function EmailEditor(props: EmailEditorProps) {
  const editor = useEmailEditor(props)
  const { design, problems, preview, panel, isHtml } = editor
  const [draggedType, setDraggedType] = useState<BlockType | null>(null)
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const indexOf = (id: unknown) =>
    design.blocks.findIndex((block) => block.id === id)

  function handleDragMove(event: DragMoveEvent) {
    const next = getDropTarget(event)
    setDropTarget((current) =>
      current?.id === next?.id && current?.side === next?.side ? current : next,
    )
  }

  function stopDragging() {
    setDraggedType(null)
    setDropTarget(null)
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const type = getNewType(active.id)
    if (type && over)
      editor.addBlock(
        type,
        dropTarget
          ? indexOf(dropTarget.id) + (dropTarget.side === 'after' ? 1 : 0)
          : design.blocks.length,
      )
    else if (over && active.id !== over.id)
      editor.moveBlock(String(active.id), indexOf(over.id))
    stopDragging()
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey)) return
    const target = event.target as HTMLElement
    if (target.closest('input, textarea')) return
    const key = event.key.toLowerCase()
    const isRedo = key === 'y' || (key === 'z' && event.shiftKey)
    if (!isRedo && key !== 'z') return
    event.preventDefault()
    if (isRedo) editor.redo()
    else editor.undo()
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex min-w-0 flex-col gap-4">
      <EditorBar editor={editor} />
      {problems.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-card p-5 text-sm"
        >
          <p className="font-semibold text-destructive">
            Corrija antes de continuar:
          </p>
          <ul className="mt-2 list-disc pl-5">
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </div>
      )}
      <DndContext
        id="blocos-do-email"
        sensors={sensors}
        collisionDetection={detectCollision}
        onDragStart={({ active }) => setDraggedType(getNewType(active.id))}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onDragCancel={stopDragging}
      >
        <div
          className={cn(
            'grid items-start gap-4',
            isHtml
              ? 'lg:grid-cols-2'
              : 'lg:grid-cols-[5.5rem_minmax(0,1fr)_19rem]',
          )}
        >
          {isHtml ? (
            <HtmlEditor editor={editor} />
          ) : (
            <>
              <BlockPalette editor={editor} />
              <div className="flex min-w-0 flex-col gap-3">
                <div className="sticky top-16 z-30">
                  <TextToolbar editor={editor} />
                </div>
                <EmailCanvas editor={editor} dropTarget={dropTarget} />
              </div>
            </>
          )}
          <Root
            value={panel}
            onValueChange={(value) => editor.setPanel(value as EmailPanel)}
            className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-4 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto"
          >
            <List aria-label="Ajustes" className="flex rounded-lg bg-muted p-1">
              {(isHtml ? HTML_PANELS : BLOCK_PANELS).map(({ value, label }) => (
                <Trigger key={value} value={value} className={TAB}>
                  {label}
                </Trigger>
              ))}
            </List>
            <Content value="sending" className="outline-none">
              <SendingSettings editor={editor} />
            </Content>
            <Content value="result" className="outline-none">
              <HtmlResult editor={editor} />
            </Content>
            <Content value="block" className="outline-none">
              <BlockSettings editor={editor} />
            </Content>
            <Content value="style" className="outline-none">
              <StyleSettings editor={editor} />
            </Content>
          </Root>
        </div>
        <DragOverlay dropAnimation={null}>
          {draggedType && (
            <div className={TILE}>
              <BlockTile type={draggedType} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
      {preview && (
        <PreviewDialog preview={preview} onClose={editor.closePreview} />
      )}
    </div>
  )
}
