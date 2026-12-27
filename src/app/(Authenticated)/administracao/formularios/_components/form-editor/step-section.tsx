import type { FormEditorState } from '@/hooks/use-form-editor'
import type { FormStep } from '@/schemas/form-definition.schema'
import { useDroppable } from '@dnd-kit/core'
import {
  ArrowDown,
  ArrowUp,
  Combine,
  EllipsisVertical,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getFields } from '@/modules/forms/form-fields'
import {
  canRemoveStep,
  getStepTarget,
  mergeStepWithPrevious,
  moveStep,
  removeStep,
  updateStep,
} from '@/modules/forms/form-editing'
import { cn } from '@/utils/cn'
import { LineInput } from './line-input'
import { EDITOR_CARD, QuestionCard } from './question-card'

interface StepMenuProps {
  editor: FormEditorState
  index: number
}

function StepMenu({
  editor: { definition, setDefinition },
  index,
}: StepMenuProps) {
  const isLast = index === definition.steps.length - 1

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Opções da etapa ${index + 1}`}
          className="absolute right-3 top-3 cursor-pointer rounded-full text-muted-foreground"
        >
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem
          disabled={index === 0}
          onSelect={() => setDefinition(moveStep(definition, index, -1))}
        >
          <ArrowUp /> Mover para cima
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={isLast}
          onSelect={() => setDefinition(moveStep(definition, index, 1))}
        >
          <ArrowDown /> Mover para baixo
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={index === 0}
          onSelect={() =>
            setDefinition(mergeStepWithPrevious(definition, index))
          }
        >
          <Combine /> Juntar com a anterior
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={!canRemoveStep(definition, index)}
          onSelect={() => setDefinition(removeStep(definition, index))}
        >
          <Trash2 /> Excluir etapa e perguntas
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function EmptyStep({ index }: { index: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: getStepTarget(index) })

  return (
    <li
      ref={setNodeRef}
      className={cn(
        'rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground transition-colors',
        isOver && 'border-primary bg-primary/5',
      )}
    >
      Arraste uma pergunta para cá
    </li>
  )
}

interface StepSectionProps {
  editor: FormEditorState
  step: FormStep
  index: number
}

export function StepSection({ editor, step, index }: StepSectionProps) {
  const { definition, setDefinition } = editor
  const { steps } = definition
  const number = index + 1
  const change = (changes: Partial<FormStep>) =>
    setDefinition(updateStep(definition, index, changes))
  const fieldsBefore = getFields({ steps: steps.slice(0, index) })

  return (
    <section aria-label={`Etapa ${number}`} className="flex flex-col gap-3">
      <div className={cn(EDITOR_CARD, 'py-4 sm:py-5')}>
        <p className="text-xs font-medium text-primary">
          Etapa {number} de {steps.length}
        </p>
        <LineInput
          aria-label={`Título da etapa ${number}`}
          placeholder="Título da etapa"
          value={step.title}
          onChange={(title) => change({ title })}
          className="pr-10 text-lg font-semibold tracking-[-0.02em]"
        />
        <LineInput
          aria-label={`Descrição da etapa ${number}`}
          placeholder="Descrição (opcional)"
          value={step.description ?? ''}
          onChange={(description) => change({ description })}
          className="text-sm text-muted-foreground"
        />
        <StepMenu editor={editor} index={index} />
      </div>
      <ol className="flex flex-col gap-3">
        {step.fields.map((field, position) => (
          <QuestionCard
            key={field.id}
            editor={editor}
            field={field}
            stepIndex={index}
            previousFields={[
              ...fieldsBefore,
              ...step.fields.slice(0, position),
            ]}
          />
        ))}
        {step.fields.length === 0 && <EmptyStep index={index} />}
      </ol>
    </section>
  )
}
