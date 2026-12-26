'use client'

import { Check, Copy } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const FEEDBACK_IN_MS = 2000

interface CopyButtonProps {
  value: string
  label: string
  className?: string
  children?: ReactNode
}

export function CopyButton({
  value,
  label,
  className,
  children = value,
}: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false)

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(value)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), FEEDBACK_IN_MS)
    } catch {
      toast.error('Não foi possível copiar. Selecione o código e copie.')
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${label} ${value}`}
      className={cn(
        'flex h-12 cursor-pointer select-text items-center gap-3.5 rounded-full px-5 font-mono text-sm outline-none transition-transform hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'bg-linear-to-br from-white from-40% to-[#d3e0fb] shadow-[inset_0_0_0_1px_rgb(10_10_10/6%),0_10px_24px_-12px_rgb(0_0_0/45%)]',
        'dark:from-[#1f1f20] dark:to-[#26314d] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/10%),0_10px_24px_-12px_rgb(0_0_0/90%)]',
        className,
      )}
    >
      <span>{children}</span>
      <span className="relative size-4">
        <Copy
          className={cn(
            'size-4 text-muted-foreground transition-all duration-200',
            isCopied && 'scale-50 opacity-0',
          )}
        />
        <span
          className={cn(
            'absolute inset-0 flex scale-50 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 transition-all duration-200',
            isCopied && 'scale-110 opacity-100',
          )}
        >
          <Check className="size-2.5" strokeWidth={4} />
        </span>
      </span>
      <span role="status" className="sr-only">
        {isCopied && 'Copiado'}
      </span>
    </button>
  )
}
