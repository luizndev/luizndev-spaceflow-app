'use client'

import { useRouter } from 'next/navigation'
import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useMemo,
  useReducer,
  useTransition,
} from 'react'

const NUDGE_INTERVAL_IN_MS = 150

interface Navigation {
  push: (href: string) => void
  refresh: () => void
  prefetch: (href: string) => void
}

const NavigationContext = createContext<Navigation | null>(null)

export function NavigationProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [, nudge] = useReducer((count: number) => count + 1, 0)

  useEffect(() => {
    if (!isPending) return
    const interval = setInterval(nudge, NUDGE_INTERVAL_IN_MS)
    return () => clearInterval(interval)
  }, [isPending])

  const navigation = useMemo(
    (): Navigation => ({
      push: (href) => startTransition(() => router.push(href)),
      refresh: () => startTransition(() => router.refresh()),
      prefetch: (href) => router.prefetch(href),
    }),
    [router],
  )

  return <NavigationContext value={navigation}>{children}</NavigationContext>
}

export function useNavigation() {
  const navigation = use(NavigationContext)
  if (!navigation)
    throw new Error('useNavigation precisa estar dentro de NavigationProvider')
  return navigation
}
