import { ChevronDown } from 'lucide-react'
import { Fragment } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  FIELD_TYPES,
  type FieldType,
  TYPE_GROUPS,
} from '@/domain/forms/form-options.constants'
import { cn } from '@/lib/utils'
import { FIELD_ICONS } from './field-icons'

interface TypeMenuProps {
  value: FieldType
  allowed?: FieldType[]
  onChange: (type: FieldType) => void
}

export function TypeMenu({ value, allowed, onChange }: TypeMenuProps) {
  const CurrentIcon = FIELD_ICONS[value]
  const groups = TYPE_GROUPS.map((types) =>
    types.filter((type) => !allowed || allowed.includes(type)),
  ).filter((types) => types.length > 0)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={`Tipo da pergunta: ${FIELD_TYPES[value]}`}
          className="h-11 w-full cursor-pointer justify-start gap-3 rounded-lg px-3 font-normal sm:w-56"
        >
          <CurrentIcon className="text-muted-foreground" />
          {FIELD_TYPES[value]}
          <ChevronDown className="ml-auto text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-lg p-1.5">
        {groups.map((types, index) => (
          <Fragment key={types[0]}>
            {index > 0 && <DropdownMenuSeparator className="my-1.5" />}
            {types.map((type) => {
              const Icon = FIELD_ICONS[type]
              return (
                <DropdownMenuItem
                  key={type}
                  onSelect={() => onChange(type)}
                  className={cn(
                    'cursor-pointer gap-3 rounded-md px-3 py-2.5',
                    type === value && 'bg-primary/10',
                  )}
                >
                  <Icon
                    className={type === value ? 'text-primary' : undefined}
                  />
                  {FIELD_TYPES[type]}
                </DropdownMenuItem>
              )
            })}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
