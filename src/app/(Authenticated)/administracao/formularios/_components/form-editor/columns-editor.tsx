import { Plus, X } from 'lucide-react'
import {
  InputField,
  SelectField,
  TextAreaField,
} from '@/components/forms/form-field'
import { Button } from '@/components/ui/button'
import { COLUMN_TYPES, MAX_COLUMNS } from '@/constants/form-options.constants'
import { newColumn, removeAt, replaceAt } from '@/modules/forms/form-editing'
import type { FormField, ItemColumn } from '@/schemas/form-definition.schema'
import { entriesOf } from '@/utils/object'
import { toSelectGroups } from './form-groups'
import { IconButton } from '@/components/ui/icon-button'

const TYPES = toSelectGroups('Tipo', entriesOf(COLUMN_TYPES))

const toChoices = (text: string) => [
  ...new Set(
    text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
  ),
]

interface ColumnsEditorProps {
  field: FormField
  onChange: (changes: Partial<FormField>) => void
}

export function ColumnsEditor({ field, onChange }: ColumnsEditorProps) {
  const { columns = [], itemName = '' } = field
  const update = (index: number, changes: Partial<ItemColumn>) =>
    onChange({
      columns: replaceAt(columns, index, { ...columns[index], ...changes }),
    })

  return (
    <div className="flex flex-col gap-4">
      <InputField
        id="nome-do-item"
        label="Nome de cada item"
        help="Aparece no botão e no título: “Adicionar software”, “Software 1”."
        placeholder="Item"
        maxLength={40}
        value={itemName}
        onChange={({ target }) => onChange({ itemName: target.value })}
      />
      <ul className="flex flex-col gap-3">
        {columns.map((column, index) => (
          <li
            key={column.id}
            aria-label={`Campo ${index + 1} do item`}
            className="flex items-start gap-2 rounded-lg border p-3"
          >
            <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
              <InputField
                id={`campo-${index}-nome`}
                label="Campo"
                value={column.label}
                onChange={({ target }) =>
                  update(index, { label: target.value })
                }
              />
              <SelectField
                id={`campo-${index}-tipo`}
                label="Tipo"
                groups={TYPES}
                value={column.type}
                onChange={(type) =>
                  update(index, {
                    type,
                    choices:
                      type === 'selecao'
                        ? (column.choices ?? ['Opção 1'])
                        : undefined,
                  })
                }
              />
              {column.type === 'selecao' && (
                <TextAreaField
                  key={column.type}
                  id={`campo-${index}-opcoes`}
                  label="Opções, uma por linha"
                  defaultValue={(column.choices ?? []).join('\n')}
                  onChange={({ target }) =>
                    update(index, { choices: toChoices(target.value) })
                  }
                  fieldClassName="sm:col-span-2"
                />
              )}
            </div>
            <IconButton
              label={`Excluir ${column.label || 'campo'}`}
              Icon={X}
              disabled={columns.length === 1}
              onClick={() => onChange({ columns: removeAt(columns, index) })}
              className="size-8"
            />
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        disabled={columns.length >= MAX_COLUMNS}
        onClick={() => onChange({ columns: [...columns, newColumn(columns)] })}
        className="cursor-pointer self-start"
      >
        <Plus /> Adicionar campo
      </Button>
    </div>
  )
}
