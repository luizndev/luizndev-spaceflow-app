import { readSessionToken, SESSION_COOKIE } from '@/server/auth/session-token'
import { getRedis } from '@/server/cache/redis'
import { env } from '@/server/config/env'
import { AppError } from '@/server/errors/app-error'
import { isTrustedOrigin } from './request-origin'
import {
  createMemoryCounter,
  createRateLimiter,
  type HitCounter,
  type RateLimiter,
  type RateLimitName,
  withFallback,
} from './rate-limiter'

export type IncomingRequest = Pick<Request, 'method' | 'headers'>

const READ_METHODS = ['GET', 'HEAD', 'OPTIONS']

const createRedisCounter = (
  redis: NonNullable<ReturnType<typeof getRedis>>,
): HitCounter => ({
  async hit(key, windowInSeconds) {
    const count = await redis.incr(key)
    if (count === 1) await redis.expire(key, windowInSeconds)
    return count
  },
})

let limiter: RateLimiter | undefined

function getRateLimiter() {
  const redis = getRedis()
  const memory = createMemoryCounter()
  return (limiter ??= createRateLimiter(
    redis ? withFallback(createRedisCounter(redis), memory) : memory,
  ))
}

export function getClientAddress(request: IncomingRequest) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',') ?? []
  return forwarded.at(-1)?.trim() || 'desconhecido'
}

function readCookie(request: IncomingRequest, name: string) {
  const cookies = request.headers.get('cookie')?.split(/;\s*/) ?? []
  return cookies
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1)
}

async function identifyClient(request: IncomingRequest) {
  const userId = await readSessionToken(readCookie(request, SESSION_COOKIE))
  return userId ? `pessoa:${userId}` : `ip:${getClientAddress(request)}`
}

export const limitLogin = (request: IncomingRequest) =>
  getRateLimiter().consume('login', `ip:${getClientAddress(request)}`)

export async function guardRequest(
  request: IncomingRequest,
  limit?: RateLimitName,
) {
  const isRead = READ_METHODS.includes(request.method)
  if (!isRead && !isTrustedOrigin(request, env.appUrl))
    throw new AppError(403, 'Origem não permitida')
  await getRateLimiter().consume(
    limit ?? (isRead ? 'leitura' : 'escrita'),
    await identifyClient(request),
  )
}
