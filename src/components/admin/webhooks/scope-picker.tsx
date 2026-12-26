import type { WebhookScope } from '@/domain/webhooks/webhook.schema'
import { Globe, type LucideIcon, UserRound } from 'lucide-react'

interface ScopeOption {
  scope: WebhookScope
  Icon: LucideIcon
  label: string
  description: string
}

interface ScopePickerProps {
  value: WebhookScope
  personName?: string
  onChange: (scope: WebhookScope) => void
}

export function ScopePicker({ value, personName, onChange }: ScopePickerProps) {
  const options: ScopeOption[] = [
    {
      scope: 'TODOS',
      Icon: Globe,
      label: 'O sistema todo',
      description: 'Dispara com a ação de qualquer pessoa',
    },
    {
      scope: 'EU',
      Icon: UserRound,
      label: personName ? `Só ${personName}` : 'Só eu',
      description: personName
        ? 'Dispara com as ações e os pedidos dessa pessoa'
        : 'Dispara com as minhas ações e os meus pedidos',
    },
  ]

  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-2 text-sm font-medium">Alcance</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map(({ scope, Icon, label, description }) => (
          <label
            key={scope}
            className="relative flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors hover:border-foreground/30 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="scope"
              aria-label={label}
              checked={scope === value}
              onChange={() => onChange(scope)}
              className="sr-only"
            />
            <Icon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <span className="text-sm">
              <span className="block font-medium">{label}</span>
              <span className="mt-0.5 block text-muted-foreground">
                {description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
