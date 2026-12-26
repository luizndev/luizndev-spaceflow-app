import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface IconButtonProps extends ComponentProps<typeof Button> {
  label: string
  Icon?: LucideIcon
  side?: ComponentProps<typeof TooltipContent>['side']
}

export function IconButton({
  label,
  Icon,
  className,
  side = 'bottom',
  children,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={label}
          className={cn(
            'size-9 shrink-0 cursor-pointer rounded-full text-muted-foreground hover:text-foreground',
            className,
          )}
          {...props}
        >
          {children ?? (Icon && <Icon />)}
        </Button>
      </TooltipTrigger>
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  )
}
