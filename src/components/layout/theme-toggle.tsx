'use client'

import type { MouseEvent } from 'react'
import { MoonIcon, SunIcon } from '@/components/icons/nav-icons'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import {
  animateThemeChange,
  type AnimationType,
} from '@/utils/theme-transition'
import { cn } from '@/utils/cn'

interface ThemeToggleProps {
  animationType?: AnimationType
  duration?: number
  variant?: 'outline' | 'ghost'
  className?: string
}

export function ThemeToggle({
  animationType = 'circle-spread',
  duration = 650,
  variant = 'outline',
  className,
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()

  function handleClick({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    const applyChange = () =>
      setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    animateThemeChange(currentTarget, applyChange, { animationType, duration })
  }

  return (
    <Button
      type="button"
      variant={variant}
      size="icon"
      aria-label="Trocar tema"
      onClick={handleClick}
      className={cn(
        'cursor-pointer rounded-full',
        variant === 'outline' && 'shadow-md',
        className,
      )}
    >
      <MoonIcon className="size-4.5 dark:hidden" />
      <SunIcon className="hidden size-4.5 dark:block" />
    </Button>
  )
}
