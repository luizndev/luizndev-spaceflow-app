import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'

interface SubmitButtonProps {
  isLoading: boolean
  className?: string
  children: ReactNode
}

export function SubmitButton({
  isLoading,
  className,
  children,
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      aria-busy={isLoading}
      className={cn(
        'cursor-pointer',
        isLoading && 'opacity-80 pointer-events-none',
        className,
      )}
    >
      {isLoading ? (
        <LoaderCircle className="animate-spin h-5 w-5 " strokeWidth={2.4} />
      ) : (
        children
      )}
    </Button>
  )
}
