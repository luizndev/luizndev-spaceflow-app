import type { AuditAction } from '@/domain/audit/audit-actions.constants'
import { Checkbox } from '@/components/ui/checkbox'
import { EVENT_GROUPS } from '@/domain/webhooks/webhook-events'

interface EventPickerProps {
  selected: AuditAction[]
  error?: string
  onChange: (actions: AuditAction[]) => void
}

export function EventPicker({ selected, error, onChange }: EventPickerProps) {
  const toggle = (action: AuditAction, isChecked: boolean) =>
    onChange(
      isChecked
        ? [...selected, action]
        : selected.filter((item) => item !== action),
    )

  return (
    <fieldset
      aria-describedby={error ? 'eventos-erro' : undefined}
      className="flex flex-col gap-4 rounded-lg border p-4 sm:col-span-2"
    >
      <legend className="sr-only">Eventos</legend>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {EVENT_GROUPS.map(({ label, events }) => (
          <div
            key={label}
            role="group"
            aria-label={label}
            className="flex flex-col gap-2.5"
          >
            <span className="text-sm font-medium">{label}</span>
            {events.map(({ action, label: eventLabel }) => (
              <label
                key={action}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground has-data-[state=checked]:text-foreground"
              >
                <Checkbox
                  checked={selected.includes(action)}
                  onCheckedChange={(isChecked) =>
                    toggle(action, isChecked === true)
                  }
                />
                {eventLabel}
              </label>
            ))}
          </div>
        ))}
      </div>
      {error && (
        <p id="eventos-erro" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </fieldset>
  )
}
