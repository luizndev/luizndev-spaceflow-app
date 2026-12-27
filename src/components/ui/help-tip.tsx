import { CircleHelp } from 'lucide-react'
import type { ReactNode } from 'react'
import { InfoTip } from './info-tip'

export function HelpTip({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <InfoTip
      label={`Ajuda: ${label}`}
      trigger={<CircleHelp className="size-4" />}
    >
      {children}
    </InfoTip>
  )
}
