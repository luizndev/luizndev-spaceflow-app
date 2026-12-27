import { Plus, Trash2 } from 'lucide-react'
import { InputField, SelectField } from '@/components/forms/form-field'
import { Button } from '@/components/ui/button'
import { MAX_ITEMS } from '@/constants/form-options.constants'
import {
  createItem,
  type FieldValue,
  type ItemValue,
} from '@/modules/forms/form-answers'
import { removeAt, replaceAt } from '@/modules/forms/form-editing'
import { getColumnError } from '@/schemas/form-answers.schema'
import type { ItemColumn } from '@/schemas/form-definition.schema'
import { type ChoiceInputProps, FieldSet } from './choice-fields'

interface CellProps {
  id: string
  column: ItemColumn
  value: string
  error?: string
  onChange: (value: string) => void
}

function Cell({
  id,
  column: { label, type, placeholder, choices = [] },
  value,
  error,
  onChange,
}: CellProps) {
  if (type === 'selecao')
    return (
      <SelectField
        id={id}
        label={label}
        error={error}
        value={value}
        placeholder={placeholder || 'Selecione'}
        groups={[
          {
            label,
            options: choices.map((choice) => ({
              value: choice,
              label: choice,
            })),
          },
        ]}
        onChange={onChange}
      />
    )
  return (
    <InputField
      id={id}
      label={label}
      error={error}
      type={type === 'link' ? 'url' : 'text'}
      placeholder={placeholder}
      value={value}
      onChange={({ target }) => onChange(target.value)}
    />
  )
}

const isItems = (value: FieldValue | undefined): value is ItemValue[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'object')

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1)

export function ItemsInput({
  field,
  common: { value, onChange, error, ...common },
}: ChoiceInputProps) {
  const { columns = [], itemName } = field
  const name = itemName || 'item'
  const filled = isItems(value) && value.length > 0
  const items = filled ? value : [createItem(field)]

  const getCellError = (column: ItemColumn, cell = '') => {
    const problem = error && getColumnError(column, cell.trim())
    return problem ? capitalize(problem) : undefined
  }

  return (
    <FieldSet {...common}>
      <ol className="flex flex-col gap-3">
        {items.map((item, index) => (
          <li
            key={index}
            aria-label={`${name} ${index + 1}`}
            className="rounded-lg border bg-muted/40 p-4"
          >
            <div className="mb-3 flex h-8 items-center justify-between">
              <p className="text-sm font-medium">
                {name} {index + 1}
              </p>
              {items.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remover ${name} ${index + 1}`}
                  onClick={() => onChange(removeAt(items, index))}
                  className="cursor-pointer text-muted-foreground"
                >
                  <Trash2 /> Remover
                </Button>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {columns.map((column) => (
                <div
                  key={column.id}
                  className={column.type === 'link' ? 'sm:col-span-2' : ''}
                >
                  <Cell
                    id={`${field.id}-${index}-${column.id}`}
                    column={column}
                    value={item[column.id] ?? ''}
                    error={getCellError(column, item[column.id])}
                    onChange={(cell) =>
                      onChange(
                        replaceAt(items, index, { ...item, [column.id]: cell }),
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        disabled={items.length >= MAX_ITEMS}
        onClick={() => onChange([...items, createItem(field)])}
        className="mt-3 w-full cursor-pointer border-dashed"
      >
        <Plus /> Adicionar {name}
      </Button>
    </FieldSet>
  )
}
