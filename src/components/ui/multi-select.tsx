'use client'

import { ChevronDown, Search } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/utils/cn'
import { fitNames } from '@/utils/fit-names'
import { matchesWords } from '@/utils/search'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { Input } from './input'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const OPTION =
  'flex cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1.5 text-sm hover:bg-accent has-focus-visible:bg-accent'

interface MultiSelectGroup {
  label: string
  options: { value: string; label: string }[]
}

interface MultiSelectProps {
  id: string
  groups: MultiSelectGroup[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder: string
  allLabel: string
  searchLabel: string
  isInvalid?: boolean
}

function summarize(labels: string[]) {
  const { visible, hiddenCount } = fitNames(labels)
  return visible.join(', ') + (hiddenCount > 0 ? ` +${hiddenCount}` : '')
}

export function MultiSelect({
  id,
  groups,
  value,
  onChange,
  placeholder,
  allLabel,
  searchLabel,
  isInvalid = false,
}: MultiSelectProps) {
  const [query, setQuery] = useState('')
  const options = groups.flatMap((group) => group.options)
  const chosen = options.filter((option) => value.includes(option.value))
  const foundGroups = groups
    .map((group) => ({
      ...group,
      options: group.options.filter(({ label }) =>
        matchesWords([label, group.label], query),
      ),
    }))
    .filter((group) => group.options.length > 0)
  const found = foundGroups.flatMap((group) => group.options)
  const foundChosen = found.filter((option) => value.includes(option.value))
  const isAllFound = found.length > 0 && foundChosen.length === found.length
  const isAll = options.length > 0 && chosen.length === options.length

  const toggle = (toggled: string[], isChecked: boolean) => {
    onChange(
      options
        .map((option) => option.value)
        .filter((item) =>
          toggled.includes(item) ? isChecked : value.includes(item),
        ),
    )
  }

  return (
    <Popover modal onOpenChange={() => setQuery('')}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          id={id}
          aria-invalid={isInvalid}
          className={cn(
            'w-full min-w-0 justify-between border-input px-3 text-sm font-normal tracking-normal',
            chosen.length === 0 && 'text-muted-foreground',
            isInvalid && 'border-red-500 text-red-500',
          )}
        >
          <span className="truncate">
            {isAll
              ? `${allLabel} (${options.length})`
              : summarize(chosen.map(({ label }) => label)) || placeholder}
          </span>
          <ChevronDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={12}
        className="flex max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) flex-col p-0"
      >
        <div className="relative border-b p-2">
          <Search className="pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9"
          />
        </div>
        {found.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Nada encontrado
          </p>
        ) : (
          <>
            <div className="border-b p-1">
              <label className={cn(OPTION, 'font-medium')}>
                <Checkbox
                  checked={
                    isAllFound || (foundChosen.length > 0 && 'indeterminate')
                  }
                  onCheckedChange={() =>
                    toggle(
                      found.map((option) => option.value),
                      !isAllFound,
                    )
                  }
                />
                {query.trim()
                  ? 'Selecionar os encontrados'
                  : 'Selecionar todos'}
              </label>
            </div>
            <div className="max-h-60 min-h-0 overflow-y-auto overscroll-contain p-1">
              {foundGroups.map((group) => (
                <div
                  key={group.label}
                  role={groups.length > 1 ? 'group' : undefined}
                  aria-label={groups.length > 1 ? group.label : undefined}
                >
                  {groups.length > 1 && (
                    <p className="px-2 pb-1 pt-2 text-xs text-muted-foreground">
                      {group.label}
                    </p>
                  )}
                  {group.options.map((option) => (
                    <label key={option.value} className={OPTION}>
                      <Checkbox
                        checked={value.includes(option.value)}
                        onCheckedChange={(isChecked) =>
                          toggle([option.value], isChecked === true)
                        }
                      />
                      <span className="min-w-0 break-words">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
