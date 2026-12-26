import { CircleHelp } from 'lucide-react'
import { type MouseEvent, type ReactNode, useState } from 'react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip'

export function HelpTip({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)

  function handleClick(event: MouseEvent) {
    event.preventDefault()
    setIsOpen(true)
  }

  return (
    <TooltipProvider>
      <Tooltip open={isOpen} onOpenChange={setIsOpen}>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={`Ajuda: ${label}`}
            onClick={handleClick}
            className="inline-flex cursor-help rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <CircleHelp className="size-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent sideOffset={4} className="max-w-64 leading-relaxed">
          {children}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
