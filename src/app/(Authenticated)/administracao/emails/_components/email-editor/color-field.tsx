import { type ReactNode, useId } from 'react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { EMAIL_COLORS } from '@/constants/email-options.constants'
import { cn } from '@/utils/cn'

const HEX = /^#[0-9a-f]{6}$/i
const FALLBACK = '#365c9d'

interface ColorPickerProps {
  label: string
  value: string | null
  emptyLabel?: string
  children: ReactNode
  onChange: (color: string | null) => void
}

export function ColorPicker({
  label,
  value,
  emptyLabel,
  children,
  onChange,
}: ColorPickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        aria-label={label}
        collisionPadding={12}
        onCloseAutoFocus={(event) => event.preventDefault()}
        className="flex w-60 flex-col gap-3 rounded-xl p-3"
      >
        <div className="grid grid-cols-6 gap-2">
          {EMAIL_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Cor ${color}`}
              aria-pressed={color === value}
              onClick={() => onChange(color)}
              style={{ backgroundColor: color }}
              className="size-7 cursor-pointer rounded-md border outline-none ring-offset-2 ring-offset-popover hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-primary"
            />
          ))}
        </div>
        <label className="flex items-center justify-between gap-3 text-sm">
          Outra cor
          <input
            type="color"
            value={HEX.test(value ?? '') ? value! : FALLBACK}
            onChange={(event) => onChange(event.target.value)}
            className="h-8 w-16 cursor-pointer rounded-md border bg-transparent p-0.5"
          />
        </label>
        {emptyLabel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(null)}
          >
            {emptyLabel}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}

const CHECKERED =
  'bg-[conic-gradient(#d3d5d8_25%,#fff_0_50%,#d3d5d8_0_75%,#fff_0)] bg-[length:10px_10px]'

interface ColorFieldProps {
  label: string
  value: string | null
  emptyLabel?: string
  onChange: (color: string | null) => void
}

export function ColorField({ label, value, ...picker }: ColorFieldProps) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span id={id} className="font-medium">
        {label}
      </span>
      <ColorPicker label={label} value={value} {...picker}>
        <button
          type="button"
          aria-label={`${label}: ${value ?? 'nenhuma'}`}
          className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-2 text-xs text-muted-foreground outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <span
            className={cn('size-5 rounded border', !value && CHECKERED)}
            style={value ? { backgroundColor: value } : undefined}
          />
          {value ?? 'Nenhuma'}
        </button>
      </ColorPicker>
    </div>
  )
}
