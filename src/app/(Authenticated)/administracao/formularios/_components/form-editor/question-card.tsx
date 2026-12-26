import type { FormEditorState } from '@/hooks/use-form-editor'
import type { FormField } from '@/schemas/form-definition.schema'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripHorizontal } from 'lucide-react'
import { cn } from '@/utils/cn'
import { FieldPreview, getConditionText } from './field-preview'
import { QuestionEditor } from './question-editor'
import { QuestionToolbar } from './question-toolbar'

export const EDITOR_CARD = 'relative rounded-xl border bg-card p-5 sm:p-6'

interface QuestionCardProps {
  editor: FormEditorState
  field: FormField
  stepIndex: number
  previousFields: FormField[]
}

export function QuestionCard({
  editor,
  field,
  stepIndex,
  previousFields,
}: QuestionCardProps) {
  const isActive = editor.activeId === field.id
  const name = field.rotulo || 'sem título'
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: field.id,
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn('group/card relative', isDragging && 'z-30')}
    >
      <div
        className={cn(
          EDITOR_CARD,
          'transition-shadow',
          !isActive && 'hover:shadow-sm',
          isActive &&
            'shadow-sm before:absolute before:inset-y-4 before:left-0 before:w-1 before:rounded-r-full before:bg-primary',
          isDragging && 'shadow-lg',
        )}
      >
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Mover pergunta ${name}`}
          className="absolute left-1/2 top-0 z-20 flex h-6 w-12 -translate-x-1/2 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground opacity-0 outline-none transition-opacity focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing group-hover/card:opacity-100 pointer-coarse:opacity-100"
        >
          <GripHorizontal className="size-4" />
        </button>
        {isActive ? (
          <QuestionEditor
            editor={editor}
            field={field}
            previousFields={previousFields}
          />
        ) : (
          <>
            <button
              type="button"
              aria-label={`Editar pergunta ${name}`}
              onClick={() => editor.setActiveId(field.id)}
              className="absolute inset-0 z-10 cursor-pointer rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
            <FieldPreview
              field={field}
              condition={getConditionText(field, editor.definicao)}
            />
          </>
        )}
      </div>
      {isActive && !isDragging && (
        <QuestionToolbar
          editor={editor}
          fieldId={field.id}
          stepIndex={stepIndex}
        />
      )}
    </li>
  )
}
