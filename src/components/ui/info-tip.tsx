import { type MouseEvent, type ReactNode, useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './tooltip'

interface InfoTipProps {
  label: string
  trigger: ReactNode
  className?: string
  children: ReactNode
}

export function InfoTip({ label, trigger, className, children }: InfoTipProps) {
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
            aria-label={label}
            onClick={handleClick}
            className={cn(
              'inline-flex cursor-help rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
              className,
            )}
          >
            {trigger}
          </button>
        </TooltipTrigger>
        <TooltipContent sideOffset={4} className="max-w-64 leading-relaxed">
          {children}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
