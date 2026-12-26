import { jwtVerify, SignJWT } from 'jose'
import { env } from '@/server/config/env'

export const SESSION_COOKIE = 'portal_session'
export const SESSION_DURATION_IN_SECONDS = 24 * 60 * 60

const getKey = () => new TextEncoder().encode(env.sessionSecret)

export function createSessionToken(userId: string) {
  return new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_IN_SECONDS}s`)
    .sign(getKey())
}

export async function readSessionToken(token: string | undefined) {
  if (!token) return null
  const key = getKey()
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] })
    return payload.sub ?? null
  } catch {
    return null
  }
}
