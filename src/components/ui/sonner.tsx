'use client'

import type { CSSProperties } from 'react'
import { useTheme } from 'next-themes'
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

const ICON_SIZE = 'size-4.5'
const ICONS: ToasterProps['icons'] = {
  success: <CircleCheck className={ICON_SIZE} />,
  error: <CircleX className={ICON_SIZE} />,
  warning: <TriangleAlert className={ICON_SIZE} />,
  info: <Info className={ICON_SIZE} />,
}
const CLASS_NAMES = {
  toast: 'gap-3! font-sans!',
  icon: 'm-0! size-8! shrink-0 justify-center! rounded-full',
  success:
    'border-emerald-600/30! dark:border-emerald-400/30! [&_[data-icon]]:bg-emerald-600/10 [&_[data-icon]]:text-emerald-600 dark:[&_[data-icon]]:bg-emerald-400/15 dark:[&_[data-icon]]:text-emerald-400',
  error:
    'border-red-600/30! dark:border-red-400/30! [&_[data-icon]]:bg-red-600/10 [&_[data-icon]]:text-red-600 dark:[&_[data-icon]]:bg-red-400/15 dark:[&_[data-icon]]:text-red-400',
  warning:
    'border-amber-600/30! dark:border-amber-400/30! [&_[data-icon]]:bg-amber-600/10 [&_[data-icon]]:text-amber-600 dark:[&_[data-icon]]:bg-amber-400/15 dark:[&_[data-icon]]:text-amber-400',
  info: 'border-primary/30! [&_[data-icon]]:bg-primary/10 [&_[data-icon]]:text-primary',
}

const Toaster = (props: ToasterProps) => {
  const { theme = 'system' } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      className="toaster group"
      icons={ICONS}
      toastOptions={{ classNames: CLASS_NAMES }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius-lg)',
        } as CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
