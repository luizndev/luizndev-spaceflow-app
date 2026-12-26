import { useState } from 'react'
import { toast } from 'sonner'
import { TextAreaField } from '@/components/reservations/form-field'
import { Button } from '@/components/ui/button'
import {
  type FormDefinition,
  formDefinitionSchema,
} from '@/domain/forms/form-definition'

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

interface FormJsonEditorProps {
  definicao: FormDefinition
  onApply: (definicao: FormDefinition) => void
}

export function FormJsonEditor({ definicao, onApply }: FormJsonEditorProps) {
  const [text, setText] = useState(() => JSON.stringify(definicao, null, 2))

  function apply() {
    const parsed = parseJson(text)
    if (parsed === undefined)
      return toast.error(
        'O JSON tem um erro de escrita. Confira vírgulas, aspas e chaves.',
      )
    const result = formDefinitionSchema.safeParse(parsed)
    if (!result.success) {
      const [{ path, message }] = result.error.issues
      return toast.error(
        path.length > 0 ? `${path.join(' > ')}: ${message}` : message,
      )
    }
    return onApply(result.data)
  }

  return (
    <div className="flex flex-col gap-3">
      <TextAreaField
        id="json"
        label="Definição em JSON"
        spellCheck={false}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-[32rem] font-mono text-xs leading-relaxed md:text-xs"
      />
      <Button
        type="button"
        variant="outline"
        className="self-start"
        onClick={apply}
      >
        Aplicar ao formulário
      </Button>
    </div>
  )
}
