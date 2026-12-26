import { RateLimitError } from '@/server/errors/app-error'

const WINDOW_IN_SECONDS = 60

export const RATE_LIMITS = {
  login: 100,
  leitura: 600,
  escrita: 120,
  exportacao: 20,
}

export type RateLimitName = keyof typeof RATE_LIMITS

export interface HitCounter {
  hit(key: string, windowInSeconds: number): Promise<number>
}

export interface RateLimiter {
  consume(name: RateLimitName, client: string): Promise<void>
}

export function createMemoryCounter(now: () => number = Date.now): HitCounter {
  const hits = new Map<string, { count: number; expiresAt: number }>()

  function removeExpired() {
    for (const [key, { expiresAt }] of hits)
      if (expiresAt <= now()) hits.delete(key)
  }

  return {
    async hit(key, windowInSeconds) {
      if (!hits.has(key)) removeExpired()
      const count = (hits.get(key)?.count ?? 0) + 1
      hits.set(key, { count, expiresAt: now() + windowInSeconds * 1000 })
      return count
    },
  }
}

export const withFallback = (
  main: HitCounter,
  fallback: HitCounter,
): HitCounter => ({
  hit: (key, windowInSeconds) =>
    main
      .hit(key, windowInSeconds)
      .catch(() => fallback.hit(key, windowInSeconds)),
})

export function createRateLimiter(
  counter: HitCounter,
  now: () => number = Date.now,
): RateLimiter {
  return {
    async consume(name, client) {
      const seconds = Math.floor(now() / 1000)
      const window = Math.floor(seconds / WINDOW_IN_SECONDS)
      const count = await counter.hit(
        `spaceflow:limite:${name}:${client}:${window}`,
        WINDOW_IN_SECONDS,
      )
      if (count > RATE_LIMITS[name])
        throw new RateLimitError(
          WINDOW_IN_SECONDS - (seconds % WINDOW_IN_SECONDS),
        )
    },
  }
}
