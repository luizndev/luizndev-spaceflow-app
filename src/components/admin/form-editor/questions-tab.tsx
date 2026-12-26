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
import { getFields } from '@/domain/forms/form-definition'
import { addField, moveField } from '@/domain/forms/form-editing'
import { cn } from '@/lib/utils'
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
        value={form.nome}
        onChange={rename}
        className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl"
      />
      <LineInput
        aria-label="Descrição do formulário"
        placeholder="Descrição que aparece no card"
        value={form.descricao}
        onChange={(descricao) => update({ descricao })}
        className="mt-1 text-sm text-muted-foreground"
      />
    </div>
  )
}

export function QuestionsTab({ editor }: { editor: FormEditorState }) {
  const { definicao, setDefinition, insert } = editor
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
              moveField(definicao, String(active.id), String(over.id)),
            )
        }}
      >
        <SortableContext
          items={getFields(definicao).map(({ id }) => id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-8">
            {definicao.etapas.map((step, index) => (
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
            addField(definicao, { stepIndex: definicao.etapas.length - 1 }),
          )
        }
      >
        <CirclePlus /> Nova pergunta no fim
      </Button>
    </div>
  )
}
