'use client'

import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react'

const DURATION_IN_MS = 400

export function SmoothHeight({
  step,
  children,
}: {
  step: string | number | boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const lastHeight = useRef<number | null>(null)

  useLayoutEffect(() => {
    if (lastHeight.current === null || !ref.current) return
    const from = `${lastHeight.current}px`
    const to = `${ref.current.offsetHeight}px`
    ref.current.animate?.(
      { height: [from, to], overflow: ['clip', 'clip'] },
      { duration: DURATION_IN_MS, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
    )
  }, [step])

  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(() => {
      lastHeight.current = ref.current?.offsetHeight ?? null
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="min-w-0">
      {children}
    </div>
  )
}
