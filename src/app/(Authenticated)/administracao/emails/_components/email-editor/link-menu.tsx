import { LinkIcon } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import type { VariableGroup } from '@/modules/emails/email-variables'
import { cn } from '@/utils/cn'
import { VariableInput } from './variable-input'

const HAS_PROTOCOL = /^(https?:\/\/|mailto:|tel:|\{\{)/i

interface LinkMenuProps {
  href: string | null
  isDisabled: boolean
  groups: VariableGroup[]
  onSave: (href: string) => void
  onRemove: () => void
}

export const completeLink = (link: string) =>
  link && !HAS_PROTOCOL.test(link) ? `https://${link}` : link

export const onlyLinks = (groups: VariableGroup[]) =>
  groups
    .map(({ label, variables }) => ({
      label,
      variables: variables.filter(({ key }) => key.endsWith('Link')),
    }))
    .filter(({ variables }) => variables.length > 0)

export function LinkMenu({
  href,
  isDisabled,
  groups,
  onSave,
  onRemove,
}: LinkMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [value, setValue] = useState(href ?? '')

  function save(event: FormEvent) {
    event.preventDefault()
    const link = completeLink(value.trim())
    setIsOpen(false)
    if (link) onSave(link)
    else onRemove()
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <IconButton
          label="Link"
          Icon={LinkIcon}
          disabled={isDisabled}
          className={cn('size-7 rounded-md', href && 'bg-accent text-primary')}
        />
      </PopoverTrigger>
      <PopoverContent
        collisionPadding={12}
        onCloseAutoFocus={(event) => event.preventDefault()}
        className="w-80 rounded-xl"
      >
        <form onSubmit={save} className="flex flex-col gap-3">
          <VariableInput
            id="link-do-texto"
            label="Para onde vai"
            placeholder="https://"
            value={value}
            groups={onlyLinks(groups)}
            onChange={setValue}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              Aplicar
            </Button>
            {href && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setIsOpen(false)
                  onRemove()
                }}
              >
                Tirar link
              </Button>
            )}
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}
