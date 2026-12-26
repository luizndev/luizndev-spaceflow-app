'use client'

import { ChevronLeft } from 'lucide-react'
import { useSidebar } from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

export function SidebarHandle() {
  const { open, toggleSidebar } = useSidebar()

  return (
    <button
      type="button"
      aria-label={open ? 'Fechar o menu lateral' : 'Abrir o menu lateral'}
      onClick={toggleSidebar}
      className="group/handle absolute inset-y-0 right-0 hidden w-3 cursor-pointer items-center justify-center outline-none md:flex"
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-all group-hover/handle:scale-110 group-hover/handle:text-foreground group-focus-visible/handle:ring-[3px] group-focus-visible/handle:ring-ring/50">
        <ChevronLeft
          className={cn(
            'size-3.5 transition-transform duration-200',
            !open && 'rotate-180',
          )}
        />
      </span>
    </button>
  )
}
