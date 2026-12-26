import type { FormEditorState } from '@/hooks/use-form-editor'
import type { FormStep } from '@/domain/forms/form-definition'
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
import { getFields } from '@/domain/forms/form-definition'
import {
  canRemoveStep,
  getStepTarget,
  mergeStepWithPrevious,
  moveStep,
  removeStep,
  updateStep,
} from '@/domain/forms/form-editing'
import { cn } from '@/lib/utils'
import { LineInput } from './line-input'
import { EDITOR_CARD, QuestionCard } from './question-card'

interface StepMenuProps {
  editor: FormEditorState
  index: number
}

function StepMenu({
  editor: { definicao, setDefinition },
  index,
}: StepMenuProps) {
  const isLast = index === definicao.etapas.length - 1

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
          onSelect={() => setDefinition(moveStep(definicao, index, -1))}
        >
          <ArrowUp /> Mover para cima
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={isLast}
          onSelect={() => setDefinition(moveStep(definicao, index, 1))}
        >
          <ArrowDown /> Mover para baixo
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={index === 0}
          onSelect={() =>
            setDefinition(mergeStepWithPrevious(definicao, index))
          }
        >
          <Combine /> Juntar com a anterior
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={!canRemoveStep(definicao, index)}
          onSelect={() => setDefinition(removeStep(definicao, index))}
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
  const { definicao, setDefinition } = editor
  const { etapas } = definicao
  const number = index + 1
  const change = (changes: Partial<FormStep>) =>
    setDefinition(updateStep(definicao, index, changes))
  const fieldsBefore = getFields({ etapas: etapas.slice(0, index) })

  return (
    <section aria-label={`Etapa ${number}`} className="flex flex-col gap-3">
      <div className={cn(EDITOR_CARD, 'py-4 sm:py-5')}>
        <p className="text-xs font-medium text-primary">
          Etapa {number} de {etapas.length}
        </p>
        <LineInput
          aria-label={`Título da etapa ${number}`}
          placeholder="Título da etapa"
          value={step.titulo}
          onChange={(titulo) => change({ titulo })}
          className="pr-10 text-lg font-semibold tracking-[-0.02em]"
        />
        <LineInput
          aria-label={`Descrição da etapa ${number}`}
          placeholder="Descrição (opcional)"
          value={step.descricao ?? ''}
          onChange={(descricao) => change({ descricao })}
          className="text-sm text-muted-foreground"
        />
        <StepMenu editor={editor} index={index} />
      </div>
      <ol className="flex flex-col gap-3">
        {step.campos.map((field, position) => (
          <QuestionCard
            key={field.id}
            editor={editor}
            field={field}
            stepIndex={index}
            previousFields={[
              ...fieldsBefore,
              ...step.campos.slice(0, position),
            ]}
          />
        ))}
        {step.campos.length === 0 && <EmptyStep index={index} />}
      </ol>
    </section>
  )
}
