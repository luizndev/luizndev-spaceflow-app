'use client'

import type { ComponentProps, KeyboardEvent, MouseEvent } from 'react'
import { useNavigation } from '@/hooks/use-navigation'
import { cn } from '@/lib/utils'

const MIDDLE_BUTTON = 1

const openInNewTab = (href: string) => window.open(href, '_blank', 'noopener')

export function AppLink({
  href,
  className,
  onClick,
  onKeyDown,
  onPointerEnter,
  ...props
}: ComponentProps<'div'> & { href: string }) {
  const navigation = useNavigation()

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (event.ctrlKey || event.metaKey) openInNewTab(href)
    else navigation.push(href)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.key === 'Enter' && !event.defaultPrevented)
      event.currentTarget.click()
  }

  return (
    <div
      role="link"
      tabIndex={0}
      {...props}
      className={cn('cursor-pointer', className)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        navigation.prefetch(href)
      }}
      onMouseDown={(event) => {
        if (event.button === MIDDLE_BUTTON) event.preventDefault()
      }}
      onAuxClick={(event) => {
        if (event.button === MIDDLE_BUTTON) openInNewTab(href)
      }}
    />
  )
}
