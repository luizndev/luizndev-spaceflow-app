import type { KeyboardEvent } from 'react'
import { GripVertical } from 'lucide-react'
import { INVITE_KEYS, type InviteKey } from '@/constants/invite.constants'
import { toPlaceholder } from '@/modules/calendar/invite-template'
import { entriesOf } from '@/utils/object'

interface KeyChipsProps {
  onInsert: (key: InviteKey) => void
}

export function KeyChips({ onInsert }: KeyChipsProps) {
  const insertWithKeyboard = (event: KeyboardEvent, key: InviteKey) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onInsert(key)
  }

  return (
    <div role="group" aria-labelledby="chaves" className="flex flex-col gap-3">
      <div>
        <p id="chaves" className="text-sm font-medium">
          Dados da reserva
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Arraste para o título ou a descrição, ou clique para pôr onde está o
          cursor.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {entriesOf(INVITE_KEYS).map(([key, label]) => (
          <span
            key={key}
            role="button"
            tabIndex={0}
            draggable
            title={toPlaceholder(key)}
            onDragStart={({ dataTransfer }) => {
              dataTransfer.setData('text/plain', toPlaceholder(key))
              dataTransfer.effectAllowed = 'copy'
            }}
            onMouseDown={({ currentTarget }) => currentTarget.focus()}
            onClick={() => onInsert(key)}
            onKeyDown={(event) => insertWithKeyboard(event, key)}
            className="flex cursor-grab select-none items-center gap-1.5 rounded-md border bg-muted/60 py-1.5 pl-1.5 pr-3 text-sm outline-none transition-colors hover:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing"
          >
            <GripVertical
              aria-hidden="true"
              className="size-3.5 text-muted-foreground"
            />
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
