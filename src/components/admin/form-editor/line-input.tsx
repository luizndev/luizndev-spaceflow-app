import type { ComponentProps, KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'

interface LineInputProps extends Omit<ComponentProps<'textarea'>, 'onChange'> {
  onChange: (value: string) => void
}

export function LineInput({
  className,
  onChange,
  onKeyDown,
  ...props
}: LineInputProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event)
    if (event.key === 'Enter') event.preventDefault()
  }

  return (
    <textarea
      rows={1}
      onChange={(event) => onChange(event.target.value.replaceAll('\n', ' '))}
      onKeyDown={handleKeyDown}
      className={cn(
        'field-sizing-content block w-full min-w-0 resize-none border-b border-transparent bg-transparent py-1.5 outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-input focus:border-primary',
        className,
      )}
      {...props}
    />
  )
}
