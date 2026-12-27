import type {
  FieldOption,
  FormField,
  OptionGroup,
} from '@/schemas/form-definition.schema'
import { X } from 'lucide-react'
import { type ClipboardEvent, useState } from 'react'
import {
  addOption,
  addOptionGroup,
  pasteOptions,
  removeOption,
  replaceAt,
  updateOption,
} from '@/modules/forms/form-editing'
import { cn } from '@/utils/cn'
import { SHOWN_ON_HOVER } from './form-groups'
import { IconButton } from '@/components/ui/icon-button'
import { LineInput } from './line-input'
import { OptionMarker } from './option-marker'
import { OptionRules } from './option-rules'
import { PhotoPicker } from '@/components/forms/photo-picker'

const LINK =
  'cursor-pointer rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50'

interface OptionsEditorProps {
  field: FormField
  onChange: (groups: OptionGroup[]) => void
}

export function OptionsEditor({ field, onChange }: OptionsEditorProps) {
  const { options: groups = [], type } = field
  const [newOptionKey, setNewOptionKey] = useState<string | null>(null)
  const isLab = type === 'laboratorio'
  const hasGroups = groups.length > 1
  const hasOneOption = groups.flatMap(({ items }) => items).length === 1

  function add(groupIndex: number) {
    setNewOptionKey(`${groupIndex}-${groups[groupIndex]?.items.length}`)
    onChange(addOption(groups, groupIndex))
  }

  function handlePaste(
    event: ClipboardEvent,
    groupIndex: number,
    index: number,
  ) {
    const lines = event.clipboardData
      .getData('text')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (lines.length < 2) return
    event.preventDefault()
    onChange(pasteOptions(groups, groupIndex, index, lines))
  }

  return (
    <div className="flex flex-col gap-5">
      {groups.map(({ group, items }, groupIndex) => (
        <div key={groupIndex} className="flex flex-col gap-1">
          {hasGroups && (
            <LineInput
              aria-label={`Nome do grupo ${groupIndex + 1}`}
              value={group}
              onChange={(name) =>
                onChange(replaceAt(groups, groupIndex, { group: name, items }))
              }
              className="text-sm font-semibold"
            />
          )}
          <ul className="flex flex-col gap-1">
            {items.map((option, index) => {
              const optionKey = `${groupIndex}-${index}`
              const update = (changes: Partial<FieldOption>) =>
                onChange(updateOption(groups, groupIndex, index, changes))
              return (
                <li
                  key={optionKey}
                  className="group/option flex items-center gap-3"
                >
                  <OptionMarker type={type} position={index + 1} />
                  {isLab && (
                    <PhotoPicker
                      label={`Foto de ${option.label}`}
                      value={option.image}
                      onChange={(image) => update({ image })}
                      className="h-9 w-12"
                    />
                  )}
                  <LineInput
                    aria-label={`Opção ${index + 1}${hasGroups ? ` de ${group}` : ''}`}
                    value={option.label}
                    autoFocus={optionKey === newOptionKey}
                    onFocus={(event) => {
                      if (optionKey === newOptionKey) event.target.select()
                    }}
                    onChange={(label) => update({ label })}
                    onPaste={(event) => handlePaste(event, groupIndex, index)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') add(groupIndex)
                    }}
                    className="text-sm"
                  />
                  <OptionRules
                    option={option}
                    hasWeekdays={isLab}
                    onChange={update}
                  />
                  <IconButton
                    label={`Excluir ${option.label || 'opção'}`}
                    Icon={X}
                    disabled={hasOneOption}
                    onClick={() =>
                      onChange(removeOption(groups, groupIndex, index))
                    }
                    className={cn(
                      'size-8',
                      SHOWN_ON_HOVER,
                      'disabled:opacity-0',
                    )}
                  />
                </li>
              )
            })}
          </ul>
          <div className="mt-1 flex items-center gap-2 pl-7.5 text-sm text-muted-foreground">
            <button
              type="button"
              className={LINK}
              onClick={() => add(groupIndex)}
            >
              Adicionar opção
            </button>
            {groupIndex === groups.length - 1 && (
              <>
                ou
                <button
                  type="button"
                  className={LINK}
                  onClick={() => onChange(addOptionGroup(groups))}
                >
                  adicionar grupo
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
