import type { FieldType } from '@/constants/form-options.constants'
import { Circle, type LucideIcon, Square } from 'lucide-react'

const ICONS: Partial<Record<FieldType, LucideIcon>> = {
  escolha: Circle,
  caixas: Square,
  multiselecao: Square,
}

interface OptionMarkerProps {
  type: FieldType
  position: number
}

export function OptionMarker({ type, position }: OptionMarkerProps) {
  const Icon = ICONS[type]
  if (Icon)
    return (
      <Icon
        aria-hidden="true"
        className="size-4.5 shrink-0 text-muted-foreground/60"
      />
    )
  return (
    <span
      aria-hidden="true"
      className="w-4.5 shrink-0 text-right text-sm tabular-nums text-muted-foreground"
    >
      {position}.
    </span>
  )
}
