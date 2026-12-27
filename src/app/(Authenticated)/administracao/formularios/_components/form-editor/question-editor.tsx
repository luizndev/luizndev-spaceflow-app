import type { FormEditorState } from '@/hooks/use-form-editor'
import type { FormField } from '@/schemas/form-definition.schema'
import { ChevronDown, Copy, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  changeFieldType,
  duplicateField,
  FIXED_FIELDS,
  removeField,
  updateField,
} from '@/modules/forms/form-editing'
import { HAS_OPTIONS, ROOM_TYPES } from '@/constants/form-options.constants'
import { cn } from '@/utils/cn'
import { ColumnsEditor } from './columns-editor'
import { FieldAnswerPreview } from './field-preview'
import { FieldSettings, hasScale, ScaleSettings } from './field-settings'
import { IconButton } from '@/components/ui/icon-button'
import { LineInput } from './line-input'
import { OptionsEditor } from './options-editor'
import { TypeMenu } from './type-menu'

interface AnswerProps {
  field: FormField
  onChange: (changes: Partial<FormField>) => void
}

function Answer({ field, onChange }: AnswerProps) {
  if (HAS_OPTIONS.includes(field.type))
    return (
      <OptionsEditor
        field={field}
        onChange={(options) => onChange({ options })}
      />
    )
  if (hasScale(field))
    return <ScaleSettings field={field} onChange={onChange} />
  if (field.type === 'itens')
    return <ColumnsEditor field={field} onChange={onChange} />
  return <FieldAnswerPreview field={field} />
}

interface QuestionEditorProps {
  editor: FormEditorState
  field: FormField
  previousFields: FormField[]
}

export function QuestionEditor({
  editor,
  field,
  previousFields,
}: QuestionEditorProps) {
  const [hasSettings, setHasSettings] = useState(false)
  const { definition, setDefinition, insert } = editor
  const isFixed = FIXED_FIELDS.includes(field.id)
  const isNotice = field.type === 'aviso'
  const change = (changes: Partial<FormField>) =>
    setDefinition(updateField(definition, field.id, changes))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <LineInput
          autoFocus
          aria-label={isNotice ? 'Texto informativo' : 'Pergunta'}
          placeholder={isNotice ? 'Escreva o texto' : 'Pergunta'}
          value={field.label}
          onChange={(label) => change({ label })}
          className="min-h-11 rounded-t-md border-input bg-muted/60 px-3 py-2.5 font-medium"
        />
        {!['date', 'shift'].includes(field.id) && (
          <TypeMenu
            value={field.type}
            allowed={field.id === 'room' ? ROOM_TYPES : undefined}
            onChange={(type) => change(changeFieldType(field, type))}
          />
        )}
      </div>

      <Answer field={field} onChange={change} />

      {hasSettings && (
        <FieldSettings
          field={field}
          isFixed={isFixed}
          previousFields={previousFields}
          onChange={change}
        />
      )}

      <div className="-mb-2 flex flex-wrap items-center justify-end gap-1 border-t pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={hasSettings}
          onClick={() => setHasSettings(!hasSettings)}
          className="-ml-2 mr-auto cursor-pointer font-normal text-muted-foreground"
        >
          Mais opções
          <ChevronDown
            className={cn('transition-transform', hasSettings && 'rotate-180')}
          />
        </Button>
        {!isFixed && (
          <>
            <IconButton
              label="Duplicar"
              Icon={Copy}
              onClick={() => insert(duplicateField(definition, field.id))}
            />
            <IconButton
              label="Excluir"
              Icon={Trash2}
              onClick={() => setDefinition(removeField(definition, field.id))}
            />
          </>
        )}
        {!isFixed && !isNotice && (
          <label className="ml-2 flex cursor-pointer items-center gap-3 border-l pl-4 text-sm">
            Obrigatória
            <Switch
              aria-label="Obrigatória"
              checked={Boolean(field.required)}
              onChange={(required) => change({ required })}
            />
          </label>
        )}
      </div>
    </div>
  )
}
