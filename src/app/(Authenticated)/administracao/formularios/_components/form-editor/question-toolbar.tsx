import type { FormEditorState } from '@/hooks/use-form-editor'
import { CirclePlus, Rows2, Type } from 'lucide-react'
import { addField, addStep } from '@/modules/forms/form-editing'
import { IconButton } from '@/components/ui/icon-button'

interface QuestionToolbarProps {
  editor: FormEditorState
  fieldId: string
  stepIndex: number
}

export function QuestionToolbar({
  editor,
  fieldId,
  stepIndex,
}: QuestionToolbarProps) {
  const { definition, insert } = editor

  return (
    <div className="mt-3 xl:absolute xl:inset-y-0 xl:left-full xl:ml-3 xl:mt-0">
      <div
        role="toolbar"
        aria-label="Adicionar ao formulário"
        className="mx-auto flex w-fit gap-1 rounded-full border bg-card p-1 shadow-sm xl:sticky xl:top-20 xl:flex-col"
      >
        <IconButton
          label="Adicionar pergunta"
          Icon={CirclePlus}
          side="right"
          onClick={() => insert(addField(definition, { fieldId }))}
        />
        <IconButton
          label="Adicionar texto informativo"
          Icon={Type}
          side="right"
          onClick={() => insert(addField(definition, { fieldId }, 'aviso'))}
        />
        <IconButton
          label="Adicionar etapa"
          Icon={Rows2}
          side="right"
          onClick={() => insert(addStep(definition, stepIndex))}
        />
      </div>
    </div>
  )
}
