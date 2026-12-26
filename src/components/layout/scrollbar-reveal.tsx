'use client'

import { useEffect } from 'react'

const IDLE_TIME_IN_MS = 900

export function ScrollbarReveal() {
  useEffect(() => {
    const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>()

    function handleScroll({ target }: Event) {
      const element =
        target === document ? document.documentElement : (target as HTMLElement)
      element.dataset.scrolling = ''
      clearTimeout(timers.get(element))
      timers.set(
        element,
        setTimeout(() => {
          delete element.dataset.scrolling
          timers.delete(element)
        }, IDLE_TIME_IN_MS),
      )
    }

    document.addEventListener('scroll', handleScroll, {
      capture: true,
      passive: true,
    })
    return () => {
      document.removeEventListener('scroll', handleScroll, { capture: true })
      timers.forEach((timer) => clearTimeout(timer))
    }
  }, [])

  return null
}
