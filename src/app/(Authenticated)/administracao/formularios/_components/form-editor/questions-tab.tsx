import type { FormEditorState } from '@/hooks/use-form-editor'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CirclePlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getFields } from '@/modules/forms/form-fields'
import { addField, moveField } from '@/modules/forms/form-editing'
import { cn } from '@/utils/cn'
import { LineInput } from './line-input'
import { EDITOR_CARD } from './question-card'
import { StepSection } from './step-section'

const MODIFIERS = [restrictToVerticalAxis]

function FormHeader({
  editor: { form, rename, update },
}: {
  editor: FormEditorState
}) {
  return (
    <div
      className={cn(
        EDITOR_CARD,
        'overflow-hidden pt-7 before:absolute before:inset-x-0 before:top-0 before:h-2 before:bg-primary sm:pt-8',
      )}
    >
      <LineInput
        aria-label="Nome do formulário"
        placeholder="Formulário sem nome"
        value={form.name}
        onChange={rename}
        className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl"
      />
      <LineInput
        aria-label="Descrição do formulário"
        placeholder="Descrição que aparece no card"
        value={form.description}
        onChange={(description) => update({ description })}
        className="mt-1 text-sm text-muted-foreground"
      />
    </div>
  )
}

export function QuestionsTab({ editor }: { editor: FormEditorState }) {
  const { definition, setDefinition, insert } = editor
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  return (
    <div className="flex flex-col gap-3">
      <FormHeader editor={editor} />
      <DndContext
        id="perguntas"
        sensors={sensors}
        modifiers={MODIFIERS}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (over)
            setDefinition(
              moveField(definition, String(active.id), String(over.id)),
            )
        }}
      >
        <SortableContext
          items={getFields(definition).map(({ id }) => id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-8">
            {definition.steps.map((step, index) => (
              <StepSection
                key={index}
                editor={editor}
                step={step}
                index={index}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <Button
        type="button"
        variant="ghost"
        className="h-12 cursor-pointer rounded-xl border border-dashed text-muted-foreground"
        onClick={() =>
          insert(
            addField(definition, { stepIndex: definition.steps.length - 1 }),
          )
        }
      >
        <CirclePlus /> Nova pergunta no fim
      </Button>
    </div>
  )
}
