import Redis from 'ioredis'
import { env } from '@/server/config/env'
import { createCache, noCache } from './cache'

function connect(url: string) {
  const redis = new Redis(url, {
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    connectTimeout: 2_000,
    commandTimeout: 300,
  })
  let hasWarned = false
  redis.on('ready', () => (hasWarned = false))
  redis.on('error', (error: Error & { code?: string }) => {
    if (!hasWarned)
      console.error(
        'Redis fora do ar, usando só o banco:',
        error.message || error.code,
      )
    hasWarned = true
  })
  return redis
}

const globalStore = globalThis as typeof globalThis & { portalRedis?: Redis }

export function getRedis() {
  if (!env.redisUrl) return null
  return (globalStore.portalRedis ??= connect(env.redisUrl))
}

export function getCache() {
  const redis = getRedis()
  return redis ? createCache(redis) : noCache
}
