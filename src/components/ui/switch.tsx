import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

interface SwitchProps extends Omit<ComponentProps<'button'>, 'onChange'> {
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Switch({
  checked,
  onChange,
  className,
  ...props
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-default disabled:opacity-50',
        checked ? 'bg-primary' : 'bg-foreground/20',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'size-5 rounded-full bg-background shadow-xs transition-transform',
          checked && 'translate-x-4',
        )}
      />
    </button>
  )
}
