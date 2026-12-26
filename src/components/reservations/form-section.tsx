import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ConnectorProps {
  isFilled: boolean
}

function Connector({ isFilled }: ConnectorProps) {
  return (
    <span
      aria-hidden="true"
      className="absolute -bottom-11 -left-6 top-11 w-0.5 -translate-x-1/2 bg-foreground/10 group-last/step:bottom-0 md:-left-10 md:top-13"
    >
      <span
        data-slot="timeline-line"
        data-filled={isFilled}
        className={cn(
          'block h-full origin-top bg-primary transition-transform duration-700 ease-out motion-reduce:transition-none',
          !isFilled && 'scale-y-0',
        )}
      />
    </span>
  )
}

interface FormSectionProps {
  step: number
  title: string
  description?: string
  isDone: boolean
  isReached: boolean
  children: ReactNode
}

export function FormSection({
  step,
  title,
  description,
  isDone,
  isReached,
  children,
}: FormSectionProps) {
  return (
    <section className="group/step relative rounded-xl border bg-card">
      <Connector isFilled={isReached && isDone} />
      <span
        aria-hidden="true"
        className={cn(
          'absolute -left-9 top-5 flex size-6 items-center justify-center rounded-full border-2 bg-background text-xs font-semibold text-muted-foreground transition-colors duration-300 md:-left-14 md:size-8 md:text-sm',
          isReached && 'border-primary text-foreground delay-500',
          isDone && 'border-primary bg-primary text-primary-foreground delay-0',
        )}
      >
        {isDone ? (
          <Check className="size-3.5 md:size-4" strokeWidth={3} />
        ) : (
          step
        )}
      </span>
      <div className="border-b px-5 py-4">
        <h2 className="font-semibold">
          {title}
          {isDone && <span className="sr-only"> (preenchido)</span>}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
        {children}
      </div>
    </section>
  )
}
