import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useMemo } from 'react'
import { createEmailRenderer } from '@/components/emails/email-renderer'
import type { EmailEditorState } from '@/hooks/use-email-editor'
import { getImageAddress } from '@/modules/emails/email-images'
import {
  getSampleValues,
  getVariableLabel,
  SAMPLE_ANSWERS,
} from '@/modules/emails/email-variables'
import { CanvasBlock } from './canvas-block'
import { VARIABLE_CLASS } from './text-extensions'

export const CANVAS_ID = 'canvas'
const MOBILE_WIDTH = 375

export interface DropTarget {
  id: string
  side: 'before' | 'after'
}

interface EmailCanvasProps {
  editor: EmailEditorState
  dropTarget: DropTarget | null
}

export function EmailCanvas({ editor, dropTarget }: EmailCanvasProps) {
  const { design, device, variableGroups, select } = editor
  const { theme, blocks } = design
  const { setNodeRef, isOver } = useDroppable({ id: CANVAS_ID })
  const renderer = useMemo(
    () =>
      createEmailRenderer({
        theme,
        values: getSampleValues(variableGroups),
        answers: SAMPLE_ANSWERS,
        getImageUrl: getImageAddress,
        renderVariable: (key) => (
          <span className={VARIABLE_CLASS}>
            {getVariableLabel(key, variableGroups)}
          </span>
        ),
      }),
    [theme, variableGroups],
  )

  return (
    <div
      ref={setNodeRef}
      data-device={device}
      onClick={() => select(null)}
      className="email-canvas min-h-[32rem] rounded-xl border px-3 pb-16 pt-12 [color-scheme:light]"
      style={{ backgroundColor: theme.background }}
    >
      <div
        role="region"
        aria-label="E-mail"
        className="mx-auto shadow-md transition-[max-width] duration-300"
        style={{
          maxWidth: device === 'mobile' ? MOBILE_WIDTH : theme.width,
          backgroundColor: theme.surface,
          borderRadius: theme.radius,
        }}
      >
        <SortableContext
          items={blocks.map(({ id }) => id)}
          strategy={verticalListSortingStrategy}
        >
          {blocks.map((block, index) => (
            <CanvasBlock
              key={block.id}
              editor={editor}
              block={block}
              index={index}
              renderer={renderer}
              dropSide={dropTarget?.id === block.id ? dropTarget.side : null}
            />
          ))}
        </SortableContext>
        {blocks.length === 0 && (
          <p
            className="m-3 rounded-lg border-2 border-dashed p-12 text-center text-sm data-[over=true]:border-primary"
            data-over={isOver}
            style={{ color: theme.textColor }}
          >
            Arraste um bloco para cá ou clique num deles para começar.
          </p>
        )}
      </div>
    </div>
  )
}
