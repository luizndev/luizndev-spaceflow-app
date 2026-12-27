import { Braces } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { IconButton } from '@/components/ui/icon-button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import type { VariableGroup } from '@/modules/emails/email-variables'

interface VariableMenuProps {
  groups: VariableGroup[]
  label?: string
  isDisabled?: boolean
  trigger?: ReactNode
  onInsert: (key: string) => void
}

export function VariableMenu({
  groups,
  label = 'Inserir dado',
  isDisabled,
  trigger,
  onInsert,
}: VariableMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        {trigger ?? (
          <IconButton
            label={label}
            Icon={Braces}
            disabled={isDisabled}
            className="size-7 rounded-md"
          />
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={12}
        onCloseAutoFocus={(event) => event.preventDefault()}
        className="flex max-h-[min(24rem,var(--radix-popover-content-available-height))] w-72 flex-col gap-3 overflow-y-auto rounded-xl p-2"
      >
        {groups.map(({ label: title, variables }) => (
          <div key={title} role="group" aria-label={title}>
            <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
              {title}
            </p>
            {variables.map(({ key, label: name }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setIsOpen(false)
                  onInsert(key)
                }}
                className="block w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-sm outline-none hover:bg-accent focus-visible:bg-accent"
              >
                {name}
              </button>
            ))}
          </div>
        ))}
      </PopoverContent>
    </Popover>
  )
}
