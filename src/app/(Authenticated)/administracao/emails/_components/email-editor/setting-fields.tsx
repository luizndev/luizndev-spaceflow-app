import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  type LucideIcon,
} from 'lucide-react'
import { useId } from 'react'
import type { EmailAlign } from '@/schemas/email-template.schema'

interface RangeFieldProps {
  label: string
  value: number
  min?: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}

export function RangeField({
  label,
  value,
  min = 0,
  max,
  step = 2,
  unit = 'px',
  onChange,
}: RangeFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <div className="flex justify-between gap-3">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="tabular-nums text-muted-foreground">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-5 w-full cursor-pointer accent-primary"
      />
    </div>
  )
}

export const ALIGNMENTS: {
  value: EmailAlign
  label: string
  Icon: LucideIcon
}[] = [
  { value: 'left', label: 'À esquerda', Icon: AlignLeft },
  { value: 'center', label: 'No centro', Icon: AlignCenter },
  { value: 'right', label: 'À direita', Icon: AlignRight },
]

interface ChoiceFieldProps<Value extends string | number> {
  label: string
  value: Value
  options: { value: Value; label: string; Icon?: LucideIcon }[]
  onChange: (value: Value) => void
}

export function ChoiceField<Value extends string | number>({
  label,
  value,
  options,
  onChange,
}: ChoiceFieldProps<Value>) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="font-medium">{label}</span>
      <div
        role="group"
        aria-label={label}
        className="flex rounded-lg border p-0.5"
      >
        {options.map(({ value: option, label: name, Icon }) => (
          <button
            key={option}
            type="button"
            aria-label={name}
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className="grid h-8 min-w-8 cursor-pointer place-items-center rounded-md px-2 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent aria-pressed:text-foreground"
          >
            {Icon ? <Icon aria-hidden="true" className="size-4" /> : name}
          </button>
        ))}
      </div>
    </div>
  )
}
