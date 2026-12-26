import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { Field } from '@/components/forms/form-field'
import { Input } from '@/components/ui/input'
import type { VariableGroup } from '@/modules/emails/email-variables'
import { toPlaceholder } from '@/utils/placeholders'
import { VariableMenu } from './variable-menu'

interface VariableInputProps {
  id: string
  label: string
  help?: string
  value: string
  placeholder?: string
  groups: VariableGroup[]
  onChange: (value: string) => void
}

export function VariableInput({
  id,
  label,
  help,
  value,
  placeholder,
  groups,
  onChange,
}: VariableInputProps) {
  const input = useRef<HTMLInputElement>(null)

  function insert(key: string) {
    const start = input.current?.selectionStart ?? value.length
    const end = input.current?.selectionEnd ?? start
    const text = toPlaceholder(key)
    flushSync(() => onChange(value.slice(0, start) + text + value.slice(end)))
    input.current?.focus()
    input.current?.setSelectionRange(start + text.length, start + text.length)
  }

  return (
    <Field id={id} label={label} help={help}>
      <div className="relative">
        <Input
          ref={input}
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="pr-10"
        />
        <div className="absolute inset-y-0 right-0.5 flex items-center">
          <VariableMenu
            groups={groups}
            label={`Inserir dado em ${label}`}
            onInsert={insert}
          />
        </div>
      </div>
    </Field>
  )
}
